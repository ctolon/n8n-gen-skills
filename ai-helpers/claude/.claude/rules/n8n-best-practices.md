# n8n Node — Best Practices & Verification Rules

Best practices and the hard requirements n8n applies when **verifying** community
nodes. Treat the verification rules as constraints, not suggestions — violating them
means rejection. Complements `n8n-node-reference.md`.

## Verification hard requirements (community nodes)

- **No external runtime dependencies.** The package must ship with zero third-party
  runtime deps — use only `n8n-workflow` (peer) and Node built-ins / n8n helpers. Heavy
  or unnecessary deps fail verification.
- **No filesystem or environment access.** The code must not read/write files or read
  environment variables. All data flows through node parameters only.
- **One third-party service per package.** A package integrates exactly one service
  (its trigger node may accompany it). No multi-service or proxy packages.
- **No Logic / Flow-control nodes**, and you may not duplicate an existing node.
- **English only** — node UI, parameter names, descriptions, help text, error messages,
  and docs must all be English.
- **License MIT**; the npm package `repository` must match the public GitHub repo
  (author/maintainer consistent).
- **Build & validate with the `n8n-node` CLI**, then scan:
  `npx @n8n/scan-community-package n8n-nodes-PACKAGE` must pass.
- **From 2026-05-01, all community nodes must be published via a GitHub Action** (with
  npm provenance). See the release workflow in `ai-helpers/scaffolding/`.

## Code standards (correctness)

- **Never mutate incoming items.** `getInputData()` returns data shared with sibling
  nodes. If you must change it, clone first:
  ```typescript
  const items = this.getInputData();
  const newItem = { json: { ...items[i].json } };   // shallow clone before editing
  ```
- **Reuse internal field names/values across operations.** When the same logical field
  appears under multiple operations, give it the same `name` (and option `value`) and
  switch visibility with `displayOptions`. n8n then preserves the user's input when they
  change operation.
- **Use built-in HTTP helpers**, never `axios`/`node-fetch`/etc. (`httpRequest`,
  `httpRequestWithAuthentication`). This also keeps the dependency list empty.
- **Process every item** in `execute()`; read per-item params at index `i`.
- **Preserve item linking** with
  `constructExecutionMetaData(returnJsonArray(data), { itemData: { item: i } })`.
- **Honour `continueOnFail()`** — push an `{ error }` item instead of throwing.

## UX

- Resource → operation → fields. `noDataExpression: true` on `resource`/`operation`.
- Required fields visible; optional fields inside a `collection`. Hide advanced options
  that have API defaults. Add `hint`/`notice`/node `hints` for setup guidance.
- Sensible `default`s; mark mandatory fields `required: true`.
- Operations/options **alphabetical by `name`**; labels/`action` in **sentence case**.

## Errors

- `NodeApiError` for API/HTTP/auth/rate-limit failures; `NodeOperationError` for
  validation/config/transform problems. Always pass `{ itemIndex }`.
- Bubble up the API's real error (message, status, error code) so users can act — never
  swallow it into a generic "Request failed".
- Set sensible `timeout`s; understand the API's error/rate-limit behaviour first.

## Security

- Mask secrets with `typeOptions: { password: true }`. Never log or output credential
  values, tokens, or request payloads containing secrets.
- Validate/escape user input that becomes part of a URL or query
  (`encodeURIComponent`).

## Versioning & maintenance

- Bump `description.version` on behaviour changes; gate fields with
  `displayOptions.show: { '@version': [N] }`. For large rewrites use the
  `VersionedNodeType` pattern (`n8n-node-reference.md` §17).
- Keep a changelog; respond to issues; track n8n breaking changes.
