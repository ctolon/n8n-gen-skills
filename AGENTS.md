# AGENTS.md — this repository

This repo is a **teaching resource + portable kit** for building n8n custom nodes (read
by OpenAI Codex and GitHub Copilot's coding agent). The publishable example package is
in `example-node/`; the root itself is not a node package.

## Layout
- `docs/en/`, `docs/tr/` — full human guide (11 chapters each).
- `example-node/` — working `n8n-nodes-weather` package: declarative `WeatherApi`,
  programmatic `WeatherTool`, `WeatherApi` credential. Build ✓ lint ✓.
- `ai-helpers/` — portable AI-agent kits (Claude Code / Copilot / Codex) in native
  formats. See `ai-helpers/README.md`.

## Scope
n8n custom-node development only (plus required TypeScript style). Do not widen scope.

## Build & verify (`example-node/`)
```bash
cd example-node
npm run build    # no TS errors
npm run lint     # must be clean
npm run lintfix  # auto-fix
```

## Authoritative reference
The complete n8n node reference (every `INodeTypeDescription` field & allowed value,
property types, declarative routing, programmatic `execute()` helpers, credentials,
triggers/webhooks, errors, lint rules, naming) is in `ai-helpers/codex/AGENTS.md` (and
mirrored for other tools under `ai-helpers/`). Read it before changing node code; never
invent n8n APIs.

## Editing rules
- Keep `docs/en` and `docs/tr` in sync; code blocks must match `example-node/`.
- Keep the three `ai-helpers` references in sync.
- After touching `example-node/`, `npm run build` and `npm run lint` must pass.
