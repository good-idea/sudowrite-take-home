# AGENTS.md

Project conventions and instructions for AI agents working in this repo.

## Before you start

- **If you are reading or editing code, read [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md)** for code style, commit, PR, and testing conventions.
- This project uses **pnpm**. Use `pnpm` for all install/run/script commands (never `npm` or `yarn`).

## Task workflow

This repo uses a task + worktree workflow. When asked to create, run, or wrap a task, use the `task` skill (`.agents/skills/task/SKILL.md`).

- Tasks live under `docs/tasks/NNN-name/TASK.md`; the template is at `docs/tasks/000-template/`.
- Create tasks with `pnpm run task:create -- "Title"`; validate with `pnpm run task:validate -- <id>`.
- Manage worktrees with `pnpm run wt:create|wt:start|wt:wrap|wt:help`.

## Commands

- `pnpm run task:list` — list tasks
- `pnpm run task:validate-all` — validate all task frontmatter
- `pnpm run wt:help` — worktree workflow help
- `pnpm test` / `pnpm run lint` / `pnpm run type-check` — preflight checks (configure as the project grows)
