---
description: Write a single concise docs/sessions/SESSION_NNN.md note for a Pi session
argument-hint: '[NNN] [latest|session-id]'
---

Create exactly one project session note: `docs/sessions/SESSION_NNN.md`.

Arguments:

- `$1` is the optional session number (`NNN`). If omitted, inspect `docs/sessions/SESSION_*.md` and choose the next zero-padded number.
- `$2` is the optional Pi session selector. Default to `latest`; otherwise treat it as a session id or partial id.

Workflow:

1. Determine `NNN`:
   - If `$1` is present, zero-pad it to three digits.
   - Otherwise find the highest existing `docs/sessions/SESSION_*.md` number and add one, starting at `001`.
2. Locate the Pi session JSONL:
   - For `latest`, use the newest modified `*.jsonl` under the current project session directory: `~/.pi/agent/sessions/--<cwd-with-slashes-replaced-by-dashes>--/`.
   - For a provided selector, search `~/.pi/agent/sessions/**/*<selector>*.jsonl`; if multiple files match, ask which one to use.
3. Read/summarize the session directly from the JSONL. Use a small shell/Python helper if useful, but write no intermediate files.
4. Run `/session-info` (or the `session_info` tool) for the selected/current session and include models used, token counts, and cost in the note. Do not guess this information from memory.
5. Redact secrets before writing. Never copy API keys, tokens, private keys, `.env` contents, or long pasted blobs into the note.
6. Ensure `docs/sessions/` exists, then write only `docs/sessions/SESSION_NNN.md`, roughly 200–500 words.
7. Commit your changes: `docs: documented session NNN`

Use this format:

```markdown
# Session NNN

**Date:** YYYY-MM-DD
**Pi session:** <session id or session filename>
**Source:** `<path to source session jsonl>`

## Models and cost

- `<provider/model>`: `<turns> turns, <tokens> tokens, <$cost>`
- **Total:** `<tokens> tokens, <$cost>`

## Summary

One short paragraph describing the session outcome.

## What happened

- 3–6 bullets covering the main asks, decisions, tool actions, and resulting files/commits.

## Decisions and tradeoffs

- 1–4 bullets for product/architecture/process decisions made during the session.

## Follow-ups

- 1–5 concrete next steps, or `None.`
```

After writing the note, report the path created/updated. If you noticed possible redactions or skipped sensitive content, mention that briefly.
