---
id: "005"
title: "Trust UX: diff review, apply/reject, undo"
slug: "trust-ux-diff-review-apply-reject-undo"
type: "feature"
status: "open"
milestone: null
created: "2026-06-10"
updated: "2026-06-10"
---

# Trust UX: diff review, apply/reject, undo

## Summary

Make AI edits trustworthy: show a diff preview before applying (read-only styled text with added/removed highlights, Apply/Reject buttons) and provide Undo for applied AI edits via a scoped `Y.UndoManager`.

## Context

The brief's product bar is "does the editing flow feel useful and trustworthy on a phone", and diff preview is a suggested extra. `TextInput` can't render styled spans well, so review mode swaps to a read-only `<Text>` rendering — which also freezes the doc during review, a feature not a bug. Undo was the chosen extra-credit feature (cheap via Yjs, big trust win).

**This is the flex task**: if time runs short, ship the fallback — apply edits immediately + Undo, skip the preview.

## Requirements

- [ ] Pending-edit state: LLM result is held (not applied); editor switches to read-only diff view with insertions/deletions styled via theme tokens
- [ ] Apply commits the edit as one `ai-edit`-tagged Yjs transaction; Reject discards and returns to editing
- [ ] Undo button reverts the last AI edit as a single step (`Y.UndoManager` filtered to the `ai-edit` origin) without eating the user's typing history
- [ ] Busy/error states are coherent across the whole flow: listening → thinking → reviewing → applied/failed

## Approach

- Compute the display diff in `shared/` (word- or sentence-level granularity for readability; reuse/extend task 004's diff)
- Pending edit is plain React state on the editor screen — nothing syncs until Apply
- `trackedOrigins: new Set(['ai-edit'])` on the UndoManager attached to the doc's `Y.Text`

## Working state at completion

Speak an instruction, review highlighted changes, Apply or Reject; Undo reverts an applied edit in one tap.

---

## Postmortem

**Models:** <!-- the models used in this session. Agents: use the /session-info command to get this. -->
**Notes:** <!-- What went well, what was tricky, approximations made, anything to improve next time -->
