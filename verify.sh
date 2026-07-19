#!/usr/bin/env bash
# Pre-record sanity gate: typecheck + tests across main and every seeded PR branch.
# Confirms each planted defect still compiles and the app still works before recording.
# Usage:  ./verify.sh   (run from the taskflow-api repo root)
set -uo pipefail

cd "$(dirname "$0")"

BRANCHES=(
  main
  feat/task-search
  feat/payment-provider-config
  feat/completion-webhook-retry
  feat/priority-ordering
)

start_branch="$(git rev-parse --abbrev-ref HEAD)"
restore() { git checkout -q "$start_branch" 2>/dev/null; }
trap restore EXIT

if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "✗ working tree is dirty — commit or stash before verifying." >&2
  exit 1
fi

fail=0
printf '%-34s %-12s %s\n' "BRANCH" "TYPECHECK" "TESTS"
printf '%-34s %-12s %s\n' "──────" "─────────" "─────"

for b in "${BRANCHES[@]}"; do
  if ! git checkout -q "$b" 2>/dev/null; then
    printf '%-34s %s\n' "$b" "✗ no such branch"
    fail=1
    continue
  fi

  if pnpm -s typecheck >/dev/null 2>&1; then tc="✓ clean"; else tc="✗ errors"; fail=1; fi

  test_out="$(pnpm -s test 2>&1)"
  if grep -qE 'Tests +[0-9]+ passed' <<<"$test_out" && ! grep -qE 'failed' <<<"$test_out"; then
    passed="$(grep -oE 'Tests +[0-9]+ passed' <<<"$test_out" | grep -oE '[0-9]+' | head -1)"
    tr="✓ ${passed} passed"
  else
    tr="✗ failing"; fail=1
  fi

  printf '%-34s %-12s %s\n' "$b" "$tc" "$tr"
done

echo
if [ "$fail" -eq 0 ]; then
  echo "✓ all branches green — safe to record."
else
  echo "✗ something is off — fix before recording." >&2
fi
exit "$fail"
