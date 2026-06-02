---
name: n8n-node-reference
description: The complete n8n custom-node API reference — every INodeTypeDescription field and allowed value, all property types/typeOptions/UI elements & hints, displayOptions, declarative routing, programmatic execute() helpers, the methods container, credentials/auth (API key, Bearer, OAuth2), triggers/webhooks, versioned nodes (VersionedNodeType), $fromAI, binary data, pagination, the @n8n/node-cli toolchain, errors, and lint rules. Load this whenever writing, editing, reviewing, or debugging n8n node or credential code so you use exact, real n8n APIs (never invented ones).
---

# n8n node reference

The full, authoritative reference is in
[`references/n8n-node-reference.md`](references/n8n-node-reference.md). Open it whenever
you touch n8n node/credential code — it is the source of truth for exact API names and
allowed values. Do not invent n8n APIs, property types, or helpers that aren't in it.

## Section map (open the reference, jump to what you need)
1. Project layout & `package.json`  ·  2. Declarative vs programmatic
3. `INodeTypeDescription` fields & allowed values  ·  4. Resource→Operation→Fields
5. `INodeProperties` types/`typeOptions`/`displayOptions`  ·  6. Declarative routing
7. Programmatic `execute()` & helpers  ·  8. Credentials & auth
9. Triggers & webhooks  ·  10. Errors, build, lint  ·  11. Naming  ·  12. Hard rules
13. Toolchain (`@n8n/node-cli`)  ·  14. UI elements & hints  ·  15. `methods` container
16. HTTP options  ·  17. Versioned nodes  ·  18. AI tools (`$fromAI`)
19. Error signatures  ·  20. Binary data  ·  21. Pagination  ·  22. Testing & local run

## Always-true essentials (the rest is in the reference)
- Prefer **declarative**; use programmatic `execute()` only when routing can't express it.
- `inputs`/`outputs` use the `['main']` literal; every property has a `default`.
- Loop all items, read per-item params at index `i`, preserve item linking with
  `constructExecutionMetaData(returnJsonArray(...), { itemData: { item: i } })`, honour
  `continueOnFail()`.
- Verify with `npm run build`/`n8n-node build` + lint before finishing.

Companion always-on rules: `.claude/rules/n8n-best-practices.md` (verification +
data-mutation + dependency policy) and `.claude/rules/typescript-style.md`.
