#!/usr/bin/env bash
# validate-kit.sh — structural lint for the ai-helpers kit itself.
#
# Checks the things that silently break agent tooling:
#   - every SKILL.md has `name` and `description` frontmatter, and the skill DIRECTORY
#     name matches the frontmatter `name` (Claude .claude/skills + Codex .agents/skills)
#   - every *.instructions.md has `applyTo`
#   - every *.prompt.md has `description`
#   - settings.json is valid JSON
#   - all shell scripts pass `bash -n`
# Run from anywhere; exits non-zero on any problem.
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
fail=0
err() { echo "✗ $1"; fail=1; }

frontmatter_value() { # $1 file, $2 key -> prints value or empty
  awk -v key="$2" '
    NR==1 && $0!="---" { exit }
    NR>1 && $0=="---" { exit }
    NR>1 { if ($0 ~ "^"key":") { sub("^"key":[[:space:]]*",""); gsub(/^["'"'"']|["'"'"']$/,""); print; exit } }
  ' "$1"
}

# --- SKILL.md files (Claude + Codex) ---
while IFS= read -r skill; do
  name="$(frontmatter_value "$skill" name)"
  desc="$(frontmatter_value "$skill" description)"
  dir="$(basename "$(dirname "$skill")")"
  [ -n "$name" ] || err "SKILL missing 'name': $skill"
  [ -n "$desc" ] || err "SKILL missing 'description': $skill"
  if [ -n "$name" ] && [ "$name" != "$dir" ]; then
    err "SKILL dir/name mismatch: dir='$dir' name='$name' ($skill)"
  fi
done < <(find "$ROOT" -name SKILL.md)

# --- Copilot instructions ---
while IFS= read -r inst; do
  [ -n "$(frontmatter_value "$inst" applyTo)" ] || err "instructions missing 'applyTo': $inst"
done < <(find "$ROOT" -name '*.instructions.md')

# --- Copilot prompts ---
while IFS= read -r prompt; do
  [ -n "$(frontmatter_value "$prompt" description)" ] || err "prompt missing 'description': $prompt"
done < <(find "$ROOT" -name '*.prompt.md')

# --- settings.json valid JSON ---
while IFS= read -r json; do
  node -e "JSON.parse(require('fs').readFileSync('$json','utf8'))" 2>/dev/null || err "invalid JSON: $json"
done < <(find "$ROOT" -name 'settings.json')

# --- shell scripts syntax ---
while IFS= read -r sh; do
  bash -n "$sh" 2>/dev/null || err "bash syntax error: $sh"
done < <(find "$ROOT" -name '*.sh')

if [ "$fail" -eq 0 ]; then
  echo "✅ validate-kit: all skills/instructions/prompts/json/scripts are well-formed"
fi
exit "$fail"
