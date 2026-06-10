---
id: "006"
title: "README and demo video"
slug: "readme-and-demo-video"
type: "chore"
status: "open"
milestone: null
created: "2026-06-10"
updated: "2026-06-10"
---

# README and demo video

## Summary

Write the submission README covering build/run instructions, product and architecture decisions, AI usage candor, and next steps. Record a short demo video.

## Context

Required deliverable per `docs/BRIEF.md`. The README is a primary evaluation artifact — honest tradeoffs matter more than polish.

## Requirements

- [ ] Build & run on an iPhone: prerequisites, `pnpm install`, start the `api/` sync server, configure LAN IP, `npx expo run:ios` with a cable
- [ ] Product decisions: multi-doc home, plain-text editor, on-device STT, diff-review trust flow (or fallback shipped), undo as the extra-credit feature
- [ ] Architecture: editor binding (TextInput ↔ Y.Text minimal ops), room-per-doc + index doc, how a second client connects without last-write-wins loss, `EditResult` union enabling structured ops later, why not a rich-text lib (10tap noted as the growth path)
- [ ] AI usage: what AI helped with, what it got wrong, what was manually reviewed/corrected (be candid)
- [ ] What's next with more time
- [ ] Short demo video: home → editor → speak "Replace Susan with Janet" → review → apply → undo; persistence/sync if time allows
- [ ] Note any unfinished tasks honestly

## Approach

Draft from the task postmortems and git history; keep it tight. Record the video on the physical device (screen recording) last.

---

## Postmortem

**Models:** <!-- the models used in this session. Agents: use the /session-info command to get this. -->
**Notes:** <!-- What went well, what was tricky, approximations made, anything to improve next time -->
