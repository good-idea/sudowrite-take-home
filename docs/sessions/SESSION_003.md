# Session 003

**Date:** 2026-06-10
**Pi session:** 019eb2b5-4453-7578-bc8b-5b07ef700db1
**Source:** `/Users/joseph/.pi/agent/sessions/--Users-joseph-Sites-sudowrite-take-home-worktrees-002-yjs-multi-document-sync-with-y-websocket-server--/2026-06-10T18-04-44-499Z_019eb2b5-4453-7578-bc8b-5b07ef700db1.jsonl`

## Models and cost

- `opencode/claude-opus-4-8`: 112 turns, 8,470,505 tokens, $7.638592
- **Total:** 8,470,505 tokens, $7.638592

## Summary

Implemented task 002: conflict-free multi-document sync. Added a ~50-line
`y-websocket` server in `api/` backed by LevelDB persistence, and bound the
app's documents to Yjs through a provider/hook layer (`useDocument`,
`useDocumentIndex`) so feature code never touches Yjs internals. Documents now
persist across app and server restarts, merge without last-write-wins loss, and
the Home list is driven by a Yjs index document. Verified end-to-end on a
physical iPhone.

## What happened

- Built `api/server.ts` (setupWSConnection + setPersistence + LeveldbPersistence) and proved persistence + conflict-free merge with a Node e2e harness before writing app code.
- Created `app/src/sync/`: `diffText` (minimal prefix/suffix diff, 18 unit tests), `yClient` (ref-counted room manager), `documentStore` (index Y.Map, metadata, seeding), and the `useDocument`/`useDocumentIndex` hooks.
- Rewired `HomeScreen` (live index + "New document") and `EditorScreen` (two-way bound editable title + body); `documents.ts` became seed-only data.
- Added `pnpm sync:server` and a `pnpm run app:ios` launcher that auto-detects the Mac's LAN IP for `EXPO_PUBLIC_SYNC_URL`, plus a README "Running the app" section.
- Resolved a chain of on-device issues: pinned the `yjs@13`/`y-websocket@1.5.4` stack, fixed a server dual-Yjs hazard via `createRequire`, and added Hermes polyfills (TextEncoder/TextDecoder, Buffer, and a pure-JS `getRandomValues` shim wired through `metro.config.js`).
- Marked task 002 completed; `type-check`, `lint`, and `test` all pass.

## Decisions and tradeoffs

- Chose the classic `yjs@13` + `y-websocket@1.5.4` stack over `y-websocket@3`, whose server uses a wire-incompatible `yjs@14`.
- Skipped a native secure-random module: Yjs only needs `getRandomValues` to seed client IDs, so a `Math.random` shim is sufficient and swappable.
- Index entries are plain objects (per-key last-write-wins for metadata); the body `Y.Text` remains the real CRDT.
- Kept the document store's index room connection as a module-load side effect for simplicity.

## Follow-ups

- Task 003: on-device speech capture feeding the editor.
- Consider awareness/cursors and a connection-status indicator if multi-user is pursued.
- Swap the random shim for real entropy only if security ever matters.
