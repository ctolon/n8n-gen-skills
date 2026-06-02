#!/usr/bin/env bash
# check-sync.sh — guard against drift between the three "reference" mirrors.
#
# The same n8n facts are duplicated in the Claude rules, the Copilot instructions, and
# the Codex AGENTS.md (the tools can't share one file). This script asserts that a set
# of canonical facts/commands appears in ALL THREE so they don't silently diverge.
# Run from anywhere; exits non-zero if any mirror is missing a canonical fact.
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# A mirror = a file that must contain every canonical fact below.
CLAUDE_REF="$ROOT/claude/.claude/skills/n8n-node-reference/SKILL.md"
# The reference may be split into references/*.md under the skill; include them all.
CLAUDE_REF_DIR="$ROOT/claude/.claude/skills/n8n-node-reference"
COPILOT_REF="$ROOT/copilot/.github/copilot-instructions.md"
CODEX_REF="$ROOT/codex/AGENTS.md"

# Canonical facts every mirror must mention (case-insensitive substring).
FACTS=(
  "VersionedNodeType"
  "scan-community-package"
  "fromAI"
  "resourceMapper"
  "httpRequestWithAuthentication"
  "constructExecutionMetaData"
  "continueOnFail"
  "n8n-community-node-package"
  "2026-05-01"
  "prepareBinaryData"
)

fail=0

# Claude reference is a directory (SKILL.md + references/*) — concatenate it.
claude_blob="$( { [ -d "$CLAUDE_REF_DIR" ] && cat "$CLAUDE_REF_DIR"/*.md "$CLAUDE_REF_DIR"/references/*.md 2>/dev/null; } || cat "$CLAUDE_REF" 2>/dev/null )"

check() { # $1 = label, $2 = haystack
  local label="$1" hay="$2" fact
  for fact in "${FACTS[@]}"; do
    if ! printf '%s' "$hay" | grep -qi -- "$fact"; then
      echo "✗ [$label] missing canonical fact: $fact"
      fail=1
    fi
  done
}

check "claude"  "$claude_blob"
check "copilot" "$(cat "$COPILOT_REF" 2>/dev/null)"
check "codex"   "$(cat "$CODEX_REF" 2>/dev/null)"

if [ "$fail" -eq 0 ]; then
  echo "✅ check-sync: all ${#FACTS[@]} canonical facts present in all three mirrors"
fi
exit "$fail"
