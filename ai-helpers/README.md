# ai-helpers — AI agent kits for n8n custom-node development

Portable, drop-in configuration that teaches AI coding agents how to build **n8n
community nodes** (`n8n-nodes-*`) in TypeScript. Each tool gets its files in its own
**native format**, so you copy a subtree into your node repo and it just works.

Scope is intentionally narrow: **only n8n custom-node development** (plus the
TypeScript style needed for it). Every kit carries the same authoritative reference, so
the agent knows the full surface — `INodeTypeDescription` fields and allowed values, all
property types/`typeOptions`/UI elements & hints, `displayOptions`, declarative routing,
programmatic `execute()` helpers, the `methods` container, credentials/auth,
triggers/webhooks, versioned nodes, `$fromAI`, binary data, pagination, testing, the
`@n8n/node-cli` toolchain, verification hard requirements (no external deps, no fs/env,
English-only, GitHub-Action publishing), errors, build & lint rules, and naming
conventions. Every non-obvious fact is sourced in [`SOURCES.md`](SOURCES.md).

> These kits target a **generic** `n8n-nodes-*` repo (standard `nodes/` and
> `credentials/` folders). They do not reference this repository's `docs/` or
> `example-node/`. For a full human tutorial, see [`../docs/en`](../docs/en) /
> [`../docs/tr`](../docs/tr); for a working package, see
> [`../example-node`](../example-node).

## What's inside

```
ai-helpers/
├── claude/       → Claude Code: CLAUDE.md + .claude/{agents,skills,rules,hooks,settings.json}
├── copilot/      → GitHub Copilot: .github/{copilot-instructions.md,instructions,prompts}
├── codex/        → OpenAI Codex: AGENTS.md + .agents/skills/
├── scaffolding/  → tool-agnostic: GitHub Action release workflow + verify-node.sh
├── scripts/      → kit maintenance: check-sync.sh, validate-kit.sh
└── SOURCES.md    → provenance: where every n8n fact was verified (+ date)
```

## Install per tool

### Claude Code
Copy the **contents** of `claude/` into your node repo root:
```bash
cp -r ai-helpers/claude/CLAUDE.md  /path/to/your-node-repo/
cp -r ai-helpers/claude/.claude    /path/to/your-node-repo/
```
You get:
- `CLAUDE.md` — lean always-on memory: a cheat-sheet + non-negotiable rules. It `@`-imports
  only the two short rules (`n8n-best-practices`, `typescript-style`).
- `.claude/skills/*` — **progressive disclosure**: `n8n-node-reference` holds the full
  API reference under `references/` and loads **on demand** (when you touch node code),
  not every session. Task skills: declarative node, programmatic node, trigger node,
  versioned node, credential, test node, publish.
- `.claude/agents/n8n-node-builder.md` — end-to-end subagent.
- `.claude/rules/*` — the two short always-on rules.
- `.claude/settings.json` + `.claude/hooks/*` — a **PostToolUse** hook that lints just the
  edited node/credential file, and a **Stop** hook that runs one build at the end of a
  turn. Claude asks you to approve hooks on first run (`jq` optional, regex fallback
  built in).

### GitHub Copilot
Copy the **contents** of `copilot/` into your node repo root:
```bash
cp -r ai-helpers/copilot/.github /path/to/your-node-repo/
```
You get: `.github/copilot-instructions.md` (repo-wide) ·
`.github/instructions/*.instructions.md` (path-scoped via `applyTo` for `nodes/**`,
`credentials/**`, `**/*.ts`) · `.github/prompts/*.prompt.md` (run from Copilot Chat: new
declarative node, new programmatic node, new trigger node, add operation, test node,
verify-and-publish).

### OpenAI Codex
Copy the **contents** of `codex/` into your node repo root:
```bash
cp -r ai-helpers/codex/AGENTS.md  /path/to/your-node-repo/
cp -r ai-helpers/codex/.agents    /path/to/your-node-repo/
```
You get: `AGENTS.md` (auto-loaded, full reference inline) · `.agents/skills/*/SKILL.md`
(repo-shared **skills** with progressive disclosure — `n8n-new-node`, `n8n-add-operation`,
`n8n-new-trigger`, `n8n-test-node`, `n8n-verify-publish`). Codex loads a skill's full
text only when its description matches your intent, or on explicit invocation.

> **Why `.agents/skills` and not `.codex/prompts`?** Codex custom prompts live only in
> the global `~/.codex/prompts` and are **deprecated** — they are *not* shared through a
> repo. Skills in `.agents/skills/` are the current, repo-shareable, version-controlled
> mechanism. Copilot's coding agent also reads `AGENTS.md`, so that file doubles for it.

### Project scaffolding (all tools)
Independently of your assistant, copy the verified project files from `scaffolding/`
(see [`scaffolding/README.md`](scaffolding/README.md)):
```bash
cp ai-helpers/scaffolding/github-workflows-release.yml /path/to/your-node-repo/.github/workflows/release.yml
cp ai-helpers/scaffolding/scripts/verify-node.sh        /path/to/your-node-repo/scripts/verify-node.sh
```
These give you the GitHub-Action release workflow (build + lint + `@n8n/scan-community-package`
+ `npm publish --provenance`) that n8n verification **requires for all community nodes
from 2026-05-01**, plus a local `verify-node.sh` gate.

## Format mapping (concept → each tool)

| Concept | Claude Code | GitHub Copilot | OpenAI Codex |
|---------|-------------|----------------|--------------|
| Always-on rules | `CLAUDE.md` + `.claude/rules/*` | `.github/copilot-instructions.md` | `AGENTS.md` |
| Path-scoped rules | (in reference) | `.github/instructions/*.instructions.md` (`applyTo`) | (in `AGENTS.md`) |
| Reusable task ("skill") | `.claude/skills/*/SKILL.md` | `.github/prompts/*.prompt.md` | `.agents/skills/*/SKILL.md` |
| Full reference (on demand) | `n8n-node-reference` skill | (inline in instructions) | (inline in `AGENTS.md`) |
| Autonomous agent | `.claude/agents/n8n-node-builder.md` | `copilot-instructions.md` + coding agent | `AGENTS.md` + Codex |
| Auto-verify hook | `.claude/settings.json` + `.claude/hooks/*` | (CI workflow) | (CI workflow) |
| CI / release | `scaffolding/` workflow | `scaffolding/` workflow | `scaffolding/` workflow |

## Maintaining the kit
The same n8n facts are mirrored in three places (the tools can't share one file):
`claude/.claude/skills/n8n-node-reference/references/`,
`copilot/.github/copilot-instructions.md`, and `codex/AGENTS.md`. Two scripts keep them
honest — run them (or wire the CI in `scaffolding/github-workflows-validate-ai-helpers.yml`):

```bash
bash ai-helpers/scripts/validate-kit.sh   # frontmatter present, skill dir==name, JSON/scripts valid
bash ai-helpers/scripts/check-sync.sh     # canonical facts present in all three mirrors
```

When n8n changes (new property type, helper, lint rule, verification requirement),
update all three mirrors + [`SOURCES.md`](SOURCES.md), then re-run both scripts.

## Root files in this repo
This repository also ships `../CLAUDE.md` and `../AGENTS.md` at its **root** — those
describe *this* teaching repo (docs + example-node + ai-helpers). The files **inside**
`ai-helpers/` are the portable kits for *your* node package. Different purpose, on
purpose.
