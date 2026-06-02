# CLAUDE.md — n8n community node package

This repository is an **n8n community node package** (`n8n-nodes-*`). You build and
maintain custom n8n nodes in TypeScript. Stay strictly in this scope — don't add
unrelated tooling.

## Always-on rules (imported)
- @.claude/rules/n8n-best-practices.md — verification hard requirements (no external
  deps, no fs/env, English-only, GitHub-Action publishing) and code standards (don't
  mutate input, field-name reuse, errors, security).
- @.claude/rules/typescript-style.md — TypeScript style for n8n nodes.

## Full API reference (loaded on demand)
The complete n8n reference is the **`n8n-node-reference` skill** (every
`INodeTypeDescription` field & value, property types, routing, helpers, credentials,
triggers, versioning, `$fromAI`, binary data, pagination, toolchain, errors, lint). It
auto-loads when you work on node/credential code; or open
`.claude/skills/n8n-node-reference/references/n8n-node-reference.md` directly. **Never
invent n8n APIs — use the reference.**

## Cheat-sheet (the must-always-know subset)
- **Style:** prefer **declarative** (`routing` on operations/fields, `requestDefaults`,
  no `execute()`); use **programmatic** (`async execute()`) only for pagination loops,
  branching, response reshaping, chained calls, or binary/non-HTTP work.
- **Shape:** `resource` → `operation` (both `options`, `noDataExpression: true`) → fields
  gated by `displayOptions.show`. `inputs: ['main']`, `outputs: ['main']` (triggers
  `inputs: []`). Every property has a `default`.
- **execute():** loop all `getInputData()` items; read per-item params at index `i`; use
  `this.helpers.httpRequestWithAuthentication.call(this, '<cred>', options)`; wrap output
  with `constructExecutionMetaData(returnJsonArray(data), { itemData: { item: i } })`;
  honour `continueOnFail()`; `return [returnData]`.
- **Errors:** `NodeOperationError` (config/input) / `NodeApiError` (API), with `{ itemIndex }`.
- **Lint:** operations/options alphabetical by `name`; labels/`action` sentence case.

## Skills (focused tasks)
- `n8n-node-reference` — the full API reference (load when coding nodes).
- `n8n-declarative-node` · `n8n-programmatic-node` · `n8n-trigger-node` ·
  `n8n-versioned-node` · `n8n-credential` · `n8n-publish-node`.

## Subagent
- `n8n-node-builder` — end-to-end node implementation (research API → build → verify).

## Auto-verification hook
`.claude/settings.json` runs `.claude/hooks/verify-on-edit.sh` after each Edit/Write to a
`nodes/**` or `credentials/**` `.ts` file (lints it, blocks on errors), and an optional
`Stop` hook builds once at the end of a turn. Copy `.claude/` into your repo to enable;
Claude will ask you to approve the hooks on first run (`jq` optional).

## Commands (always verify before reporting done)
```bash
# Modern (preferred — what n8n verification expects): @n8n/node-cli
n8n-node build      # compile + copy assets        n8n-node lint   # (--fix to autofix)
n8n-node dev        # run n8n on :5678, hot reload  n8n-node release
# Classic toolchain fallback (eslint 8 + gulp):
npm run build       # rimraf dist && tsc && gulp build:icons
npm run lint        # npm run lintfix to autofix
# Before publishing: npx @n8n/scan-community-package n8n-nodes-<x>
```

## Non-negotiable rules
1. Prefer declarative; programmatic only with a concrete reason.
2. Never invent n8n APIs, property types, or helpers not in the reference.
3. Research the API's real endpoints/auth/errors before coding.
4. Operations alphabetical by `name`; labels sentence case; every property has a
   `default`; `inputs/outputs` use `['main']`.
5. In `execute()`: loop all items, per-item index `i`, preserve item linking, honour
   `continueOnFail()`.
6. Errors via `NodeOperationError`/`NodeApiError` with `{ itemIndex }`; surface the API's
   real message.
7. Mask secrets (`password: true`); never log/output credential values.
8. **No external runtime dependencies; no filesystem or env access.** Use built-in HTTP
   helpers.
9. **Never mutate incoming items** — clone before changing (`getInputData()` is shared).
10. `build` and `lint` must pass before you finish.
