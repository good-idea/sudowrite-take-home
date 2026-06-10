/**
 * URL of the y-websocket server (see `api/`).
 *
 * - iOS simulator can reach the host machine via `localhost`.
 * - A physical iPhone must use the host machine's LAN IP, e.g.
 *   `ws://192.168.1.42:1234`. Set it at build time:
 *
 *     EXPO_PUBLIC_SYNC_URL="ws://192.168.1.42:1234" pnpm --filter app ios
 *
 * `EXPO_PUBLIC_*` vars are inlined by Expo's bundler at build time.
 */
const DEFAULT_SYNC_URL = 'ws://localhost:1234'

export const SYNC_SERVER_URL =
  process.env.EXPO_PUBLIC_SYNC_URL?.trim() || DEFAULT_SYNC_URL

/** Room that holds the index Y.Map powering the Home document list. */
export const INDEX_ROOM = 'index'

/** Room name for a document body/title, namespaced per document id. */
export function roomForDocument(id: string): string {
  return `doc:${id}`
}
