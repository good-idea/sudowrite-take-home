---
id: "004"
title: "AI edit pipeline: transcript to applied Yjs edit"
slug: "ai-edit-pipeline-transcript-to-applied-yjs-edit"
type: "feature"
status: "open"
milestone: null
created: "2026-06-10"
updated: "2026-06-10"
---

# AI edit pipeline: transcript to applied Yjs edit

## Summary

Interpret the captured voice instruction with an LLM (via OpenRouter) and apply the resulting edit to the document as minimal Yjs ops. Core architecture lives in `shared/` as pure, unit-tested functions.

## Context

This is the heart of the take-home: speech-to-edit, not dictation. Decision: the LLM returns **full revised text** for now, but the types are a discriminated union so **structured ops** can be added later without touching downstream code. Applying via diff → minimal Y.Text ops (not a full-text overwrite) is what makes the conflict-free sync story honest.

## Requirements

- [ ] `shared/`: `EditResult` discriminated union — `{ kind: 'full_text', text }` now; shaped so `{ kind: 'ops', ops: EditOp[] }` is a drop-in later
- [ ] `shared/`: `resolveEdit(currentText, result): string` normalizing any variant to final text
- [ ] `shared/`: `diffToYjsOps(oldText, newText)` (or equivalent apply helper) producing minimal insert/delete ranges
- [ ] Vitest unit tests for resolver + diff (replace-all, paragraph cut, paragraph replace, no-op)
- [ ] OpenRouter client: sends instruction + current doc text with a system prompt framing "editing instructions, not dictation"; parses/validates the response (zod)
- [ ] Editor flow: captured instruction → loading state → edit applied to `Y.Text` in a single transaction tagged with an `ai-edit` origin → error state on failure
- [ ] Brief's examples work end-to-end: "Replace Susan with Janet", "Cut the second paragraph", "Make the opening paragraph more ominous"
- [ ] API key not hardcoded in the app bundle if avoidable (env/config; fine to note tradeoff for a take-home)

## Approach

- Pipeline: `transcript + doc → LLM → EditResult → resolveEdit → newText → diff → Y.Text ops`
- Model: a fast, capable OpenRouter model (e.g. claude-haiku / gemini-flash class); low temperature; ask for JSON
- The `ai-edit` transaction origin is groundwork for task 005's scoped UndoManager
- Keep `shared/` pure (no React, no network) so vitest runs at the repo root

## Working state at completion

Say "Replace Susan with Janet" — the doc updates everywhere Susan appears, and the change syncs.

---

## Postmortem

**Models:** <!-- the models used in this session. Agents: use the /session-info command to get this. -->
**Notes:** <!-- What went well, what was tricky, approximations made, anything to improve next time -->
