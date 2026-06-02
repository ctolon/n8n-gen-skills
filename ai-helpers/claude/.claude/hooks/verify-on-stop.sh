#!/usr/bin/env bash
# Stop hook: run ONE build when Claude finishes a turn, to catch cross-file/type errors
# that a per-file lint can't (the heavy check runs once per turn, not per edit).
#
# No-ops unless this looks like an n8n node package (has package.json + a nodes/ dir),
# so it's safe to leave enabled in any project. Exit 2 blocks the stop and feeds the
# build error back to Claude so it fixes the build before ending.
set -uo pipefail

PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$PWD}"
cd "$PROJECT_DIR" 2>/dev/null || exit 0
[ -f package.json ] || exit 0
[ -d nodes ] || exit 0

# Prefer the package build script; fall back to the n8n-node CLI.
if node -e "process.exit(require('./package.json').scripts?.build ? 0 : 1)" 2>/dev/null; then
  OUTPUT="$(npm run build 2>&1)"; STATUS=$?
else
  OUTPUT="$(npx --no-install n8n-node build 2>&1)"; STATUS=$?
fi

if [ "$STATUS" -ne 0 ]; then
  echo "Build failed — fix before finishing:" >&2
  echo "$OUTPUT" | tail -n 40 >&2
  exit 2   # blocking: Claude keeps working to fix the build
fi

exit 0
