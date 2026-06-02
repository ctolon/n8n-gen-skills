# SOURCES — provenance for the n8n facts in this kit

Every non-obvious n8n fact in these kits was verified against an authoritative source.
This file records where each came from so future maintainers can re-check freshness.

**Verified on 2026-06-02** against: n8n-docs `main`, the n8n monorepo `master`, the
OpenAI Codex docs, and the Claude Code docs. Re-verify when n8n ships a major release.

| Fact group | Source |
|------------|--------|
| Declarative vs programmatic, node base files, `INodeTypeDescription` | n8n-docs `integrations/creating-nodes/build/declarative-style-node`, `…/programmatic-style-node`, `…/reference/node-base-files/structure` |
| UI elements, hints, `resourceMapper`, `filter`, `requiresDataPath` | n8n-docs `…/build/reference/ui-elements` |
| HTTP helper options (`arrayFormat`, `returnFullResponse`, `encoding`, `proxy`, …) | n8n-docs `…/build/reference/http-helpers` |
| `methods.loadOptions` (`ILoadOptionsFunctions` → `INodePropertyOptions[]`) | n8n-docs `…/build/reference/node-base-files/programmatic-style-parameters` |
| Error constructors (`NodeApiError`, `NodeOperationError` + options) | n8n-docs `…/build/reference/error-handling` |
| Node versioning — `VersionedNodeType`, base description, `defaultVersion`, v1/v2 | n8n-docs `…/build/reference/node-versioning` |
| `VersionedNodeType` constructor order `super(nodeVersions, baseDescription)` | n8n source `packages/nodes-base/nodes/Set/Set.node.ts` |
| Code standards — don't mutate input, reuse field names, built-in HTTP only | n8n-docs `…/build/reference/code-standards` |
| Verification — no external deps, no fs/env, English-only, MIT, repo match, GitHub-Action+provenance from 2026-05-01, `npx @n8n/scan-community-package` | n8n-docs `…/build/reference/verification-guidelines` |
| `@n8n/node-cli` commands (`new`, `build`, `dev`, `lint`, `release`) | n8n-docs `…/build/n8n-node`; `n8n-io/n8n-nodes-starter` `package.json` (`prerelease` used in `prepublishOnly`) |
| `$fromAI(key, description?, type?, defaultValue?)` (key 1–64 `[a-zA-Z0-9_-]`; type string/number/boolean/json) | n8n-docs `advanced-ai/examples/using-the-fromai-function` |
| Binary data — `prepareBinaryData(data, filePath?)`, `assertBinaryData(i, prop)`, `getBinaryStream(id)`, `BINARY_ENCODING`, item `binary` shape | n8n source `packages/nodes-base/nodes/ReadBinaryFile/…`, `…/WriteBinaryFile/…` |
| Testing reality — no `n8n-node test` command; test = node-linter + run locally + manual | n8n-docs `…/test/` (index, node-linter, run-node-locally), `…/build/n8n-node` |
| Claude Code hooks (`settings.json` events, matcher, `command`, exit 2 blocking, `${CLAUDE_PROJECT_DIR}`) | Claude Code docs `code.claude.com/docs/en/hooks` |
| Codex skills — `.agents/skills/<name>/SKILL.md`, progressive disclosure, repo-shared; custom prompts deprecated/global | OpenAI Codex docs `developers.openai.com/codex/skills`, `…/custom-prompts` |
| GitHub Copilot — `copilot-instructions.md`, `*.instructions.md` (`applyTo`), `*.prompt.md` | GitHub/VS Code Copilot customization docs |

## Conservatively omitted (docs were incomplete — not fabricated)
- Declarative `routing.send` / `routing.output.postReceive` full type list: the n8n-docs
  page is a TODO stub. Only the confirmed `postReceive` types are listed
  (`rootProperty`, `setKeyValue`, `sort`) — "among others".
- Declarative `routing.operations.pagination` config schema: not authoritatively
  documented; the kit gives the programmatic pagination loop and notes the declarative
  option exists without inventing its keys.
- `getBinaryDataBuffer(i, prop)` convenience helper: commonly available, but the verified
  read path uses `assertBinaryData` + `getBinaryStream`/`Buffer.from(data, BINARY_ENCODING)`.
