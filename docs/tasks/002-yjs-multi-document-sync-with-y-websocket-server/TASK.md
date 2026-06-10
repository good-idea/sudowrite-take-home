---
id: '002'
title: 'Yjs multi-document sync with y-websocket server'
slug: 'yjs-multi-document-sync-with-y-websocket-server'
type: 'feature'
status: 'in-progress'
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

- [ ] `api/`: y-websocket server with persistence (LevelDB via `y-leveldb` or equivalent), started with a single pnpm script
- [ ] Room-per-document naming (`doc:<id>`) with each document's body in a `Y.Text`
- [ ] Index doc (`Y.Map` of `{ id, title, snippet, updatedAt }`) drives the Home list; snippet/title update on edit
- [ ] Editor `TextInput` bound two-way to `Y.Text`: local typing produces minimal insert/delete ops (diff old vs new), remote updates re-render
- [ ] "New document" action on Home creates a doc + index entry
- [ ] Kill app and/or server, relaunch — text survives
- [ ] Two clients (phone + simulator) editing the same doc converge without clobbering

## Approach

- Server: ~30 lines — `y-websocket/bin/utils` `setupWSConnection` + persistence binding
- App: `app/src/sync/` with a provider/hook layer (`useDocument(id)`, `useDocumentIndex()`) so feature code never touches Yjs internals
- Text binding: on `onChangeText`, compute a simple common-prefix/suffix diff against the current `Y.Text` and apply as delete+insert in one transaction; preserve cursor where cheap, don't gold-plate
- App connects to the server over LAN IP (configurable via env/constant)

## Working state at completion

Docs listed from the index doc, edits persist to the server, restart-safe, two clients merge.

---

## Postmortem

**Models:** <!-- the models used in this session. Agents: use the /session-info command to get this. -->
**Notes:** <!-- What went well, what was tricky, approximations made, anything to improve next time -->
