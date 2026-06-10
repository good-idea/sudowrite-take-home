---
id: '002'
title: 'Yjs multi-document sync with y-websocket server'
slug: 'yjs-multi-document-sync-with-y-websocket-server'
type: 'feature'
status: 'completed'
milestone: null
created: '2026-06-10'
updated: '2026-06-10'
---

# Yjs multi-document sync with y-websocket server

## Summary

Add a y-websocket server with persistence in `api/`, and bind the app's documents to Yjs: one room per document plus an index doc that powers the Home screen. Documents persist across app and server restarts and merge conflict-free.

## Context

The brief requires a conflict-free sync architecture (Yjs) persisting text to a server, and we must be able to explain how a second client connects without last-write-wins data loss. Builds on task 001's app shell; replaces its hardcoded documents.

## Requirements

- [x] `api/`: y-websocket server with persistence (LevelDB via `y-leveldb`), started with a single pnpm script (`pnpm sync:server`)
- [x] Room-per-document naming (`doc:<id>`) with each document's body in a `Y.Text`
- [x] Index doc (`Y.Map` of `{ id, title, snippet, updatedAt }`) drives the Home list; snippet/title update on edit
- [x] Editor `TextInput` bound two-way to `Y.Text`: local typing produces minimal insert/delete ops (diff old vs new), remote updates re-render
- [x] "New document" action on Home creates a doc + index entry
- [x] Kill app and/or server, relaunch — text survives
- [x] Two clients (phone + simulator) editing the same doc converge without clobbering

## Approach

- Server: ~30 lines — `y-websocket/bin/utils` `setupWSConnection` + persistence binding
- App: `app/src/sync/` with a provider/hook layer (`useDocument(id)`, `useDocumentIndex()`) so feature code never touches Yjs internals
- Text binding: on `onChangeText`, compute a simple common-prefix/suffix diff against the current `Y.Text` and apply as delete+insert in one transaction; preserve cursor where cheap, don't gold-plate
- App connects to the server over LAN IP (configurable via env/constant)

## Working state at completion

Docs listed from the index doc, edits persist to the server, restart-safe, two clients merge.

---

## Postmortem

**Models:** `opencode/claude-opus-4-8` (112 turns, 8,470,505 tokens, $7.638592)

**Notes:**

- **Server is ~50 lines as planned.** `y-websocket`'s `bin/utils` (`setupWSConnection` + `setPersistence`) wired to a `LeveldbPersistence`. Verified persistence (write → kill → restart → read) and conflict-free merge (two independent docs converge identically) at the protocol level before touching the app.
- **Version pinning was the first real decision.** `y-websocket@3` ships a server package built on `yjs@14`/`@y/protocols`, which is wire-incompatible with the `yjs@13` client stack. Pinned the whole stack to the battle-tested classic combo (`yjs@13` + `y-websocket@1.5.4`).
- **Dual-package hazard on the server.** ESM `import` of `yjs` vs `bin/utils`' CJS `require('yjs')` produced two Yjs instances ("Yjs was already imported") and would break `instanceof` checks in `applyUpdate`; fixed by loading the Yjs-touching libs through one `createRequire`.
- **React Native / Hermes needed three polyfills**, discovered one at a time on-device: `TextEncoder`/`TextDecoder` (`text-encoding`), `Buffer` (`buffer`), and `getRandomValues`. For the last, `lib0`'s RN `webcrypto` build hard-requires `isomorphic-webcrypto`; since Yjs only uses it to seed client IDs (not security-critical), redirected it via a Metro resolver to a pure-JS `Math.random` shim instead of adding a native secure-random module. Documented as swappable.
- **Approximations:** index metadata stored as plain objects (per-key last-write-wins is fine for title/snippet; the body text is the real CRDT). `Math.random` client-ID entropy. An in-process integration harness couldn't prove cross-client merge because Node/tsx loads two Yjs copies — relied on the api-level e2e for that proof instead.
- **AI/manual split:** agent wrote all code and the e2e/unit harnesses; the human caught the stale-Metro-from-another-worktree issue, steered the "do we need crypto?" simplification, and verified the full flow on a physical iPhone (seed, edit, new doc, restart survival, two-client merge).
