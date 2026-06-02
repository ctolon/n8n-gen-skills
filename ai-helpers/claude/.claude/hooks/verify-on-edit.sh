#!/usr/bin/env bash
# PostToolUse hook: lint the SINGLE n8n node/credential file Claude just edited.
#
# Claude Code passes the tool event as JSON on stdin; we read `tool_input.file_path`.
# Only TypeScript files under nodes/ or credentials/ are checked, and we lint just that
# file (fast) rather than the whole package. Exit 2 is BLOCKING: stderr is fed back to
# Claude so it fixes lint errors immediately. Anything else is ignored (exit 0).
set -uo pipefail

INPUT="$(cat)"

if command -v jq >/dev/null 2>&1; then
  FILE_PATH="$(printf '%s' "$INPUT" | jq -r '.tool_input.file_path // empty')"
else
  FILE_PATH="$(printf '%s' "$INPUT" | sed -n 's/.*"file_path"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n1)"
fi

case "$FILE_PATH" in
  *nodes/*.ts | *credentials/*.ts) ;;
  *) exit 0 ;;
esac

PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$PWD}"
cd "$PROJECT_DIR" 2>/dev/null || exit 0
[ -f package.json ] || exit 0

# Lint just the edited file. Prefer a local eslint (works for eslint 8 .eslintrc and
# eslint 9 flat config); fall back to the package lint script if eslint isn't resolvable.
if [ -x node_modules/.bin/eslint ]; then
  OUTPUT="$(node_modules/.bin/eslint "$FILE_PATH" 2>&1)"; STATUS=$?
elif node -e "process.exit(require('./package.json').scripts?.lint ? 0 : 1)" 2>/dev/null; then
  OUTPUT="$(npm run lint 2>&1)"; STATUS=$?
else
  OUTPUT="$(npx --no-install eslint "$FILE_PATH" 2>&1)"; STATUS=$?
fi

if [ "$STATUS" -ne 0 ]; then
  echo "n8n lint failed for ${FILE_PATH}. Fix these before continuing:" >&2
  echo "$OUTPUT" >&2
  exit 2   # blocking
fi

exit 0
