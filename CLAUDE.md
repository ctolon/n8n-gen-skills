# CLAUDE.md — this repository

This repo is a **teaching resource + portable kit** for building n8n custom nodes. It
is not itself a publishable `n8n-nodes-*` package at the root; the publishable example
lives in `example-node/`.

## Layout
- `docs/en/`, `docs/tr/` — the full human guide, 11 chapters each (overview →
  requirements → structure → declarative → programmatic → properties → credentials →
  triggers → testing → publishing → best practices).
- `example-node/` — a working `n8n-nodes-weather` package (declarative `WeatherApi` +
  programmatic `WeatherTool` + `WeatherApi` credential). Build ✓ lint ✓.
- `ai-helpers/` — portable AI-agent kits (Claude Code / Copilot / Codex) in each tool's
  native format. See `ai-helpers/README.md`.

## Scope
Everything here is about **n8n custom-node development only** (plus the TypeScript style
needed for it). Don't add unrelated tooling or widen scope.

## Working in `example-node/`
```bash
cd example-node
npm run build    # rimraf dist && tsc && gulp build:icons — must have no TS errors
npm run lint     # eslint-plugin-n8n-nodes-base — must be clean
npm run lintfix  # auto-fix ordering/casing
```
The complete n8n reference an agent needs (every `INodeTypeDescription` field, property
types, routing, helpers, credentials, lint rules) is in
`ai-helpers/claude/.claude/skills/n8n-node-reference/references/n8n-node-reference.md`.
Read it before changing node code. Fact provenance is in `ai-helpers/SOURCES.md`.

## Editing rules
- Keep `docs/en` and `docs/tr` in sync; code blocks must match `example-node/`.
- Keep the three `ai-helpers` references in sync (Claude
  `skills/n8n-node-reference/references/`, `copilot/.github/copilot-instructions.md`,
  `codex/AGENTS.md`); run `bash ai-helpers/scripts/check-sync.sh` and
  `bash ai-helpers/scripts/validate-kit.sh` after edits.
- After touching `example-node/`, run `npm run build` and `npm run lint`.
