#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=./wt-common.sh
source "${SCRIPT_DIR}/wt-common.sh"

# ── Args ──────────────────────────────────────────────────────────────────────

if [[ $# -lt 1 ]]; then
  echo "Usage: pnpm run wt:start -- <task-number> [--autostart] [--model high|mid|low|mini|auto] [--no-attach]" >&2
  exit 1
fi

TASK_ARG="$1"
shift

AUTOSTART=false
NO_ATTACH=false
MODEL_CHOICE=""
MODEL_PROVIDED=false
MODEL=""

MODEL_HIGH="opencode/claude-opus-4-8"
MODEL_MID="openai-codex/gpt-5.5"
MODEL_LOW="openai-codex/gpt-5.4"
MODEL_MINI="openai-codex/gpt-5.4-mini"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --autostart)
      AUTOSTART=true
      shift
      ;;
    --no-attach)
      NO_ATTACH=true
      shift
      ;;
    --model)
      if [[ $# -lt 2 ]]; then
        echo "Error: --model requires one of: high, mid, low, mini, auto" >&2
        exit 1
      fi
      MODEL_CHOICE="$2"
      MODEL_PROVIDED=true
      shift 2
      ;;
    *)
      echo "Error: Unknown option: $1" >&2
      echo "Usage: pnpm run wt:start -- <task-number> [--autostart] [--model high|mid|low|mini|auto] [--no-attach]" >&2
      exit 1
      ;;
  esac
done

if [[ "$AUTOSTART" == true && "$MODEL_PROVIDED" != true ]]; then
  echo "Error: --autostart requires --model high|mid|low|mini|auto" >&2
  exit 1
fi

if [[ "$MODEL_PROVIDED" == true ]]; then
  case "$MODEL_CHOICE" in
    high|mid|low|mini|auto)
      ;;
    *)
      echo "Error: --model must be one of: high, mid, low, mini, auto" >&2
      exit 1
      ;;
  esac
fi

TASK_ID=$(resolve_task_id "$TASK_ARG")

# ── Resolve task ──────────────────────────────────────────────────────────────

TASK_FILE=$(find_task_file "$TASK_ID")

SLUG=$(get_field "$TASK_FILE" slug)
WORKTREE="$(pwd)/worktrees/${TASK_ID}-${SLUG}"
SESSION="${TASK_ID}-${SLUG}"
TASK_PATH="docs/tasks/${TASK_ID}-${SLUG}/TASK.md"

if [[ ! -d "$WORKTREE" ]]; then
  echo "Error: Worktree not found at ${WORKTREE}" >&2
  echo "Run 'pnpm run wt:create -- ${TASK_ID}' first." >&2
  exit 1
fi

# ── Resolve and validate model options ───────────────────────────────────────

resolve_model() {
  local choice="$1"
  case "$choice" in
    high)
      echo "$MODEL_HIGH"
      ;;
    mid)
      echo "$MODEL_MID"
      ;;
    low)
      echo "$MODEL_LOW"
      ;;
    mini)
      echo "$MODEL_MINI"
      ;;
    auto)
      auto_select_model
      ;;
    *)
      echo "Error: --model must be one of: high, mid, low, mini, auto" >&2
      return 1
      ;;
  esac
}

auto_select_model() {
  local worktree_task_file="${WORKTREE}/${TASK_PATH}"
  local output
  local choice

  if [[ ! -f "$worktree_task_file" ]]; then
    echo "Error: Task file not found at ${worktree_task_file}" >&2
    return 1
  fi

  echo "Selecting model automatically by reviewing ${TASK_PATH}..." >&2

  output=$(pi \
    --model "$MODEL_MINI" \
    --no-tools \
    --no-session \
    --system-prompt "You are a task complexity classifier. Read the provided TASK.md and output exactly one word: high, mid, low, or mini. Choose high for very complex architecture, risky production changes, or broad cross-system work; mid for normal feature/refactor work; low for small scoped implementation or debugging; mini for trivial docs, config, or mechanical changes. Do not explain your choice." \
    -p \
    "@${worktree_task_file}" \
    "Pick the smallest appropriate model tier for executing this task. Output exactly one word: high, mid, low, or mini." \
    2>/dev/null) || {
    echo "Error: automatic model selection failed" >&2
    return 1
  }

  choice=$(printf '%s\n' "$output" | sed -nE 's/^[[:space:]]*(high|mid|low|mini)[[:space:]]*$/\1/p' | tail -1)

  if [[ -z "$choice" ]]; then
    echo "Error: automatic model selection returned an unexpected response:" >&2
    printf '%s\n' "$output" >&2
    return 1
  fi

  echo "Auto-selected model tier: ${choice}" >&2
  resolve_model "$choice"
}

if [[ "$AUTOSTART" == true ]]; then
  if ! command -v pi >/dev/null 2>&1; then
    echo "Error: pi CLI not found in PATH" >&2
    exit 1
  fi
fi

# ── Create or attach tmux session ────────────────────────────────────────────

SESSION_CREATED=false

if tmux has-session -t "$SESSION" 2>/dev/null; then
  echo "Using existing tmux session '${SESSION}'."
else
  echo "Creating tmux session '${SESSION}' in ${WORKTREE}..."
  tmux new-session -d -s "$SESSION" -c "$WORKTREE"
  SESSION_CREATED=true
fi

if [[ "$AUTOSTART" == true ]]; then
  if [[ "$SESSION_CREATED" == true ]]; then
    MODEL=$(resolve_model "$MODEL_CHOICE")
    PROMPT="Read ${TASK_PATH} and execute this task. Work only in this worktree. Use the task skill if applicable. Run appropriate checks. Leave a concise final summary with changed files and validation results. Do not wrap, merge, or remove the worktree."
    printf -v MODEL_ARG '%q' "$MODEL"
    printf -v PROMPT_ARG '%q' "$PROMPT"
    tmux send-keys -t "$SESSION" "pi --model ${MODEL_ARG} ${PROMPT_ARG}" C-m
    echo "Started Pi in session '${SESSION}' with model '${MODEL}'."
  else
    echo "Session already existed; skipping autostart to avoid interrupting active work."
  fi
fi

if [[ "$NO_ATTACH" == true ]]; then
  echo "Detached tmux session ready: ${SESSION}"
  echo "Attach with: tmux attach-session -t ${SESSION}"
  exit 0
fi

if [[ -n "${TMUX:-}" ]]; then
  echo "Switching to session '${SESSION}'..."
  tmux switch-client -t "$SESSION"
else
  echo "Attaching to session '${SESSION}'..."
  tmux attach-session -t "$SESSION"
fi
