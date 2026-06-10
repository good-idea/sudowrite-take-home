import { WebsocketProvider } from 'y-websocket'
import * as Y from 'yjs'

import { SYNC_SERVER_URL } from './config'

/**
 * A live Yjs room: one shared Y.Doc + WebsocketProvider per room name.
 * Multiple callers (e.g. the Home index subscriber and an open editor) share
 * the same instance via reference counting.
 */
export type Room = {
  name: string
  doc: Y.Doc
  provider: WebsocketProvider
  /** True once the initial state has synced from the server. */
  synced: boolean
}

type RoomEntry = Room & {
  refCount: number
  teardownTimer: ReturnType<typeof setTimeout> | null
  syncListeners: Set<(synced: boolean) => void>
}

const rooms = new Map<string, RoomEntry>()

// Keep a room alive briefly after the last release so quick navigation
// (Home -> editor -> back) doesn't tear down and re-establish the socket, and
// so a freshly created document's first update has time to flush to the server.
const TEARDOWN_DELAY_MS = 2000

function createRoom(name: string): RoomEntry {
  const doc = new Y.Doc()
  const provider = new WebsocketProvider(SYNC_SERVER_URL, name, doc, {
    connect: true,
  })

  const entry: RoomEntry = {
    name,
    doc,
    provider,
    synced: false,
    refCount: 0,
    teardownTimer: null,
    syncListeners: new Set(),
  }

  provider.on('sync', (isSynced: boolean) => {
    entry.synced = isSynced
    for (const listener of entry.syncListeners) listener(isSynced)
  })

  return entry
}

/** Acquire (and connect if needed) the room. Pair every call with `release`. */
export function acquireRoom(name: string): Room {
  let entry = rooms.get(name)
  if (!entry) {
    entry = createRoom(name)
    rooms.set(name, entry)
  }
  if (entry.teardownTimer) {
    clearTimeout(entry.teardownTimer)
    entry.teardownTimer = null
  }
  entry.refCount += 1
  return entry
}

/** Release a previously acquired room; the socket closes once unused. */
export function releaseRoom(name: string): void {
  const entry = rooms.get(name)
  if (!entry) return
  entry.refCount = Math.max(0, entry.refCount - 1)
  if (entry.refCount > 0 || entry.teardownTimer) return

  entry.teardownTimer = setTimeout(() => {
    const current = rooms.get(name)
    if (!current || current.refCount > 0) return
    current.provider.destroy()
    current.doc.destroy()
    rooms.delete(name)
  }, TEARDOWN_DELAY_MS)
}

/**
 * Subscribe to a room's sync status. Fires immediately with the current value
 * and returns an unsubscribe function.
 */
export function onRoomSync(
  room: Room,
  listener: (synced: boolean) => void
): () => void {
  const entry = room as RoomEntry
  entry.syncListeners.add(listener)
  listener(entry.synced)
  return () => {
    entry.syncListeners.delete(listener)
  }
}
