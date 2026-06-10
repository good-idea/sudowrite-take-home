---
id: '000'
title: '[Task Title]'
slug: 'template'
type: 'feature' # feature|bug|enhancement|chore|research
status: 'open' # open|in-progress|blocked|completed|cancelled
milestone: null
created: '2025-01-01'
updated: '2025-01-01'
---

# [Task Title]

## Summary

Brief description of what needs to be accomplished.

## Context

Why this is needed and any relevant background information.

## Requirements

- [ ] Specific requirement or acceptance criteria
- [ ] Another measurable outcome
- [ ] Clear definition of done

## Approach

High-level strategy or implementation notes (if known).

## Sub Tasks

If this needs to be broken down into parallel work, create subtask files in `./subtasks/`:

- [ ] Subtask 1 description [001-subtask-1](./subtasks/001-subtask-template/SUBTASK.md)
- [ ] Subtask 2 description

---

## Postmortem

**Models:** <!-- the models used in this session. Agents: use the /session-info command to get this. -->
**Notes:** <!-- What went well, what was tricky, approximations made, anything to improve next time -->

<!--
## Template Instructions

This template provides a minimal starting point. Feel free to:

### Add sections as needed:
- **Dependencies** - Other work that must complete first
- **Technical Details** - Architecture, design decisions
- **Resources** - Links to designs, docs, or references
- **Discussion** - Open questions, trade-offs
- **Testing Strategy** - Specific test requirements
- **Rollout Plan** - Deployment or migration steps

### Remove sections that don't apply:
- Small bugs might not need an Approach section
- Simple features might not need subtask breakdown
- Research items might not have clear Requirements

### Keep it natural:
- Write for both humans and agents
- Focus on clarity over structure
- Add detail where it helps, skip where it doesn't

### Directory structure:
```
docs/tasks/001-feature-name/
├── TASK.md           # This file
└── subtasks/         # Optional, only if breaking down
    ├── 001-subtask-name/
    │   └── SUBTASK.md
    └── 002-subtask-name/
        └── SUBTASK.md
```
-->
