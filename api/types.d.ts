// Minimal ambient declarations for y-websocket / y-leveldb server utilities,
// which ship without their own TypeScript types.

declare module 'y-websocket/bin/utils' {
  import type { IncomingMessage } from 'node:http'
  import type * as Y from 'yjs'
  import type { WebSocket } from 'ws'

  export interface Persistence {
    provider: unknown
    bindState: (docName: string, ydoc: Y.Doc) => void | Promise<void>
    writeState: (docName: string, ydoc: Y.Doc) => void | Promise<void>
  }

  export function setPersistence(persistence: Persistence | null): void
  export function getPersistence(): Persistence | null
  export function setupWSConnection(
    conn: WebSocket,
    req: IncomingMessage,
    options?: { docName?: string; gc?: boolean }
  ): void
}

declare module 'y-leveldb' {
  import type * as Y from 'yjs'

  export class LeveldbPersistence {
    constructor(location: string, options?: unknown)
    getYDoc(docName: string): Promise<Y.Doc>
    storeUpdate(docName: string, update: Uint8Array): Promise<void>
    clearDocument(docName: string): Promise<void>
    flushDocument(docName: string): Promise<void>
  }
}
