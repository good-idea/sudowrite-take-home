// Import polyfills before any Yjs/y-websocket code constructs a provider.
import './polyfills'

import type * as Y from 'yjs'

import { seedDocuments } from '../features/documents/documents'
import { INDEX_ROOM, roomForDocument } from './config'
import { diffText } from './diffText'
import { acquireRoom, onRoomSync, releaseRoom, type Room } from './yClient'

/** One entry in the index Y.Map; powers the Home document list. */
export type DocumentMeta = {
  id: string
  title: string
  snippet: string
  updatedAt: number
}

const SNIPPET_MAX_LENGTH = 140

// The index room is needed for the whole app session, so acquire it once and
// never release it.
const indexRoom = acquireRoom(INDEX_ROOM)
const indexMap = indexRoom.doc.getMap<DocumentMeta>('documents')

export function getIndexRoom(): Room {
  return indexRoom
}

/** A document's collaborative title text. */
export function getTitleText(doc: Y.Doc): Y.Text {
  return doc.getText('title')
}

/** A document's collaborative body text. */
export function getBodyText(doc: Y.Doc): Y.Text {
  return doc.getText('body')
}

/**
 * Apply the minimal delete+insert needed to turn the Y.Text's current value
 * into `next`, in a single transaction. No-ops when nothing changed.
 */
export function applyText(text: Y.Text, next: string): void {
  const edit = diffText(text.toString(), next)
  if (!edit) return
  const doc = text.doc
  const run = () => {
    if (edit.deleteCount > 0) text.delete(edit.index, edit.deleteCount)
    if (edit.insert) text.insert(edit.index, edit.insert)
  }
  if (doc) doc.transact(run)
  else run()
}

function makeSnippet(body: string): string {
  const collapsed = body.replace(/\s+/g, ' ').trim()
  if (collapsed.length <= SNIPPET_MAX_LENGTH) return collapsed
  return `${collapsed.slice(0, SNIPPET_MAX_LENGTH).trimEnd()}…`
}

/**
 * Recompute and store a document's index entry from its current title/body.
 * Skips the write (and the `updatedAt` bump) when nothing meaningful changed,
 * so observing remote no-op updates doesn't churn the index.
 */
export function updateDocumentMeta(
  id: string,
  title: string,
  body: string
): void {
  const cleanTitle = title.trim() || 'Untitled'
  const snippet = makeSnippet(body)
  const existing = indexMap.get(id)
  if (
    existing &&
    existing.title === cleanTitle &&
    existing.snippet === snippet
  ) {
    return
  }
  indexMap.set(id, {
    id,
    title: cleanTitle,
    snippet,
    updatedAt: Date.now(),
  })
}

function createId(): string {
  return `doc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function writeDocument(id: string, title: string, body: string): void {
  const name = roomForDocument(id)
  const room = acquireRoom(name)
  const titleText = getTitleText(room.doc)
  const bodyText = getBodyText(room.doc)
  room.doc.transact(() => {
    if (title) titleText.insert(0, title)
    if (body) bodyText.insert(0, body)
  })
  updateDocumentMeta(id, titleText.toString(), bodyText.toString())
  // The yClient teardown delay keeps the socket alive long enough to flush
  // this initial update before the room is reclaimed.
  releaseRoom(name)
}

/** Create a new, empty document and its index entry. Returns the new id. */
export function createDocument(initialTitle = 'Untitled'): string {
  const id = createId()
  writeDocument(id, initialTitle, '')
  return id
}

/** Documents for the Home list, most recently updated first. */
export function listDocuments(): DocumentMeta[] {
  return [...indexMap.values()].sort((a, b) => b.updatedAt - a.updatedAt)
}

/** Observe index changes (additions, edits). Returns an unsubscribe function. */
export function observeIndex(listener: () => void): () => void {
  const handler = () => listener()
  indexMap.observe(handler)
  return () => indexMap.unobserve(handler)
}

let hasSeeded = false

function seedIfEmpty(): void {
  if (hasSeeded) return
  hasSeeded = true
  if (indexMap.size > 0) return
  for (const sample of seedDocuments) {
    writeDocument(sample.id, sample.title, sample.body)
  }
}

// Seed the sample documents the first time we successfully sync an empty index.
// Waiting for sync avoids clobbering documents already persisted on the server.
onRoomSync(indexRoom, (synced) => {
  if (synced) seedIfEmpty()
})
