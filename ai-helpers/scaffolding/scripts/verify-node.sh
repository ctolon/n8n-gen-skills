#!/usr/bin/env bash
# verify-node.sh — local quality gate for an n8n community node package.
# Runs the same checks n8n verification expects: build, lint, and the community scan.
# Copy to your repo (e.g. scripts/verify-node.sh) and run from the package root.
#
# Usage: bash scripts/verify-node.sh
set -euo pipefail

cd "$(dirname "$0")/.." 2>/dev/null || true

if [ ! -f package.json ]; then
  echo "error: run this from your n8n node package root (no package.json found)." >&2
  exit 1
fi

run() {
  # Run an npm script if it exists, otherwise fall back to the n8n-node CLI.
  local script="$1" fallback="$2"
  if node -e "process.exit(require('./package.json').scripts?.['$script'] ? 0 : 1)"; then
    echo "▶ npm run $script"
    npm run "$script"
  else
    echo "▶ npx $fallback"
    npx $fallback
  fi
}

echo "== Build =="
run build "n8n-node build"

echo "== Lint =="
run lint "n8n-node lint"

echo "== Scan community package =="
PKG_NAME="$(node -p "require('./package.json').name")"
npx @n8n/scan-community-package "$PKG_NAME"

echo "✅ verify-node: all checks passed for $PKG_NAME"
