#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=./wt-common.sh
source "${SCRIPT_DIR}/wt-common.sh"

# ── Args ──────────────────────────────────────────────────────────────────────

if [[ $# -lt 1 ]]; then
  echo "Usage: pnpm run wt:create -- <task-number>" >&2
  exit 1
fi

TASK_ID=$(resolve_task_id "$1")

# ── Resolve task ──────────────────────────────────────────────────────────────

echo "Task: $TASK_ID"
TASK_FILE=$(find_task_file "$TASK_ID")

SLUG=$(get_field "$TASK_FILE" slug)
TYPE=$(get_field "$TASK_FILE" type)
BRANCH="${TYPE}/${TASK_ID}-${SLUG}"
WORKTREE="worktrees/${TASK_ID}-${SLUG}"

echo "Task:     ${TASK_ID}-${SLUG}"
echo "Branch:   ${BRANCH}"
echo "Worktree: ${WORKTREE}"
echo ""

# ── Guard against existing worktree ──────────────────────────────────────────

if [[ -d "$WORKTREE" ]]; then
  echo "Error: Worktree already exists at ${WORKTREE}" >&2
  exit 1
fi

# ── Update task frontmatter & commit ─────────────────────────────────────────

pnpm run task:update -- "$TASK_ID" --status=in-progress
pnpm exec prettier --write "$TASK_FILE" --log-level silent
git add "$TASK_FILE"

if git diff --cached --quiet -- "$TASK_FILE"; then
  echo "No docs changes to commit for task ${TASK_ID}."
else
  git commit -m "docs: updated status for task ${TASK_ID}"
fi

# ── Create worktree & branch ──────────────────────────────────────────────────

git worktree add -b "$BRANCH" "$WORKTREE"

# ── Write per-worktree environment ───────────────────────────────────────────
# PORT_OFFSET = the numeric task ID (e.g. task 006 → offset 6).
# Useful for projects that need per-worktree port offsets.

PORT_OFFSET=$((10#$TASK_ID))

set_env_value() {
  local file="$1"
  local key="$2"
  local value="$3"

  mkdir -p "$(dirname "$file")"
  touch "$file"

  if grep -q "^${key}=" "$file"; then
    sed -i '' "s#^${key}=.*#${key}=${value}#" "$file"
  else
    [[ -s "$file" ]] && [[ $(tail -c1 "$file" | wc -l) -eq 0 ]] && echo >> "$file"
    echo "${key}=${value}" >> "$file"
  fi
}

ENV_FILE="${WORKTREE}/.env"

# Copy root .env into the worktree if present
if [[ -f ".env" ]]; then
  cp ".env" "$ENV_FILE"
  echo "Copied .env → ${ENV_FILE}"
else
  mkdir -p "$(dirname "$ENV_FILE")"
  touch "$ENV_FILE"
fi

set_env_value "$ENV_FILE" "PORT_OFFSET" "$PORT_OFFSET"
set_env_value "$ENV_FILE" "TASK_NUMBER" "$TASK_ID"

echo "Set TASK_NUMBER=${TASK_ID}, PORT_OFFSET=${PORT_OFFSET}"

# ── Write per-worktree metadata ───────────────────────────────────────────────
# Plaintext, .env-style file at the worktree root. Gitignored. Read by wt:wrap.

WORKTREE_INFO_FILE="${WORKTREE}/.worktree-info"
{
  echo "TASK_NUMBER=${TASK_ID}"
} > "$WORKTREE_INFO_FILE"
echo "Wrote ${WORKTREE_INFO_FILE}"

# ── Install dependencies ──────────────────────────────────────────────────────

echo "Running pnpm install in worktree root..."
(cd "$WORKTREE" && pnpm install)

echo ""
echo "✓ Worktree ready at ${WORKTREE}"
