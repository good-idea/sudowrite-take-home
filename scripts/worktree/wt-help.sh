#!/usr/bin/env bash
# Prints usage information for all wt:* scripts.

cat <<'EOF'
Worktree scripts — manage Git worktrees around the task workflow.

USAGE
  pnpm run wt:create -- <task-number>
  pnpm run wt:init   -- <task-number> [wt:start options]
  pnpm run wt:start  -- <task-number> [--autostart] [--model high|mid|low|mini|auto] [--no-attach]
  pnpm run wt:wrap   -- [--allow-incomplete]
  pnpm run wt:help

COMMANDS
  wt:create <task-number>
    Set up a new worktree for a task:
      1. Reads docs/tasks/<NNN>-*/TASK.md to derive the branch name
         (<type>/<id>-<slug>) and worktree path (worktrees/<id>-<slug>).
      2. Updates the task status to 'in-progress' via 'pnpm run task:update'.
      3. Creates the Git worktree and branch with 'git worktree add'.
      4. Copies .env to the worktree root (if present) and sets PORT_OFFSET/TASK_NUMBER.
      5. Runs 'pnpm install' in the worktree root.

  wt:init <task-number> [wt:start options]
    Runs wt:create, then forwards remaining options to wt:start.

  wt:start <task-number> [--autostart] [--model high|mid|low|mini|auto] [--no-attach]
    Open (or attach to) a tmux session named <id>-<slug> rooted in the
    worktree directory.

    Options:
      --autostart        Start a Pi session in the tmux session with a prompt
                         instructing it to execute the task.
      --model <tier>     Pi model tier to use with --autostart. Required when
                         --autostart is provided. One of: high, mid, low, mini,
                         auto. Tiers map to opencode/claude-opus-4-8,
                         openai-codex/gpt-5.5, openai-codex/gpt-5.4, and
                         openai-codex/gpt-5.4-mini respectively. The auto tier
                         runs a quick non-interactive Pi review of TASK.md and
                         chooses high, mid, low, or mini.
      --no-attach        Create or reuse the tmux session, then return without
                         attaching or switching to it.

  wt:wrap [--allow-incomplete]
    Run from inside a worktree. Checks preflight before opening a PR:
      1. Confirms the task is marked completed (unless --allow-incomplete).
      2. Confirms the worktree has no uncommitted changes.
      3. Fetches origin/main and checks the branch is cleanly mergeable.
      4. Runs preflight checks: type-check, lint, and test.

EXAMPLES
  pnpm run wt:create -- 7
  pnpm run wt:start -- 7
  pnpm run wt:start -- 7 --no-attach
  pnpm run wt:start -- 7 --autostart --model auto --no-attach
  pnpm run wt:init -- 7 --autostart --model mid --no-attach
  pnpm run wt:wrap
EOF
