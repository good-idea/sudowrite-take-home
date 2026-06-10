import http from 'node:http'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { WebSocketServer } from 'ws'

// y-websocket/bin/utils, y-leveldb, and yjs all use CommonJS `require('yjs')`.
// Loading them through one CJS require keeps a single Yjs instance, avoiding
// the "Yjs was already imported" dual-package hazard that breaks instanceof
// checks inside applyUpdate.
const require = createRequire(import.meta.url)
const Y = require('yjs') as typeof import('yjs')
const { LeveldbPersistence } =
  require('y-leveldb') as typeof import('y-leveldb')
const { setupWSConnection, setPersistence } =
  require('y-websocket/bin/utils') as typeof import('y-websocket/bin/utils')

const dirname = path.dirname(fileURLToPath(import.meta.url))

const host = process.env.HOST ?? '0.0.0.0'
const port = Number(process.env.PORT ?? 1234)
const dataDir = process.env.YDATA_DIR ?? path.join(dirname, '.ydata')

// Persist every Yjs room to LevelDB so documents survive server restarts.
// Each room (`doc:<id>` and the `index` room) is namespaced inside one store.
const persistence = new LeveldbPersistence(dataDir)

setPersistence({
  provider: persistence,
  bindState: async (docName, ydoc) => {
    // Merge whatever was persisted for this room into the live doc...
    const persisted = await persistence.getYDoc(docName)
    Y.applyUpdate(ydoc, Y.encodeStateAsUpdate(persisted))
    // ...then append every future update so the store stays current.
    ydoc.on('update', (update: Uint8Array) => {
      void persistence.storeUpdate(docName, update)
    })
  },
  writeState: async () => {
    // Updates are flushed incrementally above; nothing to do on disconnect.
  },
})

const server = http.createServer((_req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' })
  res.end('y-websocket server ok\n')
})

const wss = new WebSocketServer({ server })
wss.on('connection', (conn, req) => setupWSConnection(conn, req))

server.listen(port, host, () => {
  console.log(`y-websocket server listening on ws://${host}:${port}`)
  console.log(`persisting documents to ${dataDir}`)
})
