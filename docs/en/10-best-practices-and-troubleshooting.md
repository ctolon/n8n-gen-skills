# 10 — Best Practices & Troubleshooting

## Design & UX

- **Mirror n8n conventions.** Use the resource → operation → fields pattern. Group
  optional fields under an **Additional Fields** `collection`. Users already know
  this layout from built-in nodes.
- **Name things consistently.** `displayName` in Title Case; `name` in camelCase;
  package `n8n-nodes-...`; class PascalCase.
- **Write helpful `description`/`hint` text** on every parameter. Add a `notice`
  field for setup requirements.
- **Set good `default`s** and mark truly required fields `required: true`.
- **Use `noDataExpression: true`** on `resource`/`operation` selectors.
- **Prefer declarative** unless you genuinely need `execute()` logic.

## Data handling

- **Always loop over `getInputData()`** in programmatic nodes — process every item,
  not just the first.
- **Preserve item linking.** Wrap output with
  `constructExecutionMetaData(returnJsonArray(data), { itemData: { item: i } })` so
  n8n can map output rows back to input rows. This powers downstream expressions and
  the "pin/edit" UX.
- **Read per-item parameters with the item index:**
  `this.getNodeParameter('city', i)`. Index `0` is fine only for values that are the
  same for all items (like `resource`/`operation`).
- **Make operations idempotent where the API allows it** (use upserts / `PUT` over
  blind `POST` when re-running is likely).

## Errors

- Throw **`NodeOperationError(this.getNode(), msg, { itemIndex })`** for config/input
  problems.
- Throw **`NodeApiError(this.getNode(), error, { itemIndex })`** for upstream API
  failures — it formats the HTTP error for the user.
- **Honour `this.continueOnFail()`**: push an `{ json: { error } }` item with the
  right `itemData` instead of throwing, so workflows can keep going.
- Surface actionable messages ("Invalid API key" beats "Request failed with 401").

## Pagination & rate limits

- For declarative nodes, use `routing.operations.pagination`.
- For programmatic nodes, loop until the cursor/next-page token is exhausted,
  appending to `returnData`.
- Respect `Retry-After` / 429 responses; back off rather than hammering the API.

## Versioning

- Bump `description.version` when you change a node's behaviour.
- Gate version-specific fields with `displayOptions: { show: { '@version': [2] } }`.
- For large rewrites, use the versioned-node pattern (`INodeVersionedType` /
  `NodeVersionedType`) so old workflows keep working on v1 while new ones get v2.

## Security

- Mask secrets with `typeOptions: { password: true }`.
- Never log credential values or echo them into output JSON.
- Validate and sanitise user input that becomes part of a URL or query.
- Keep runtime dependencies minimal — fewer deps means faster, safer, more likely to
  pass verification.

## Quality gates before publishing

```bash
npm run build    # no TypeScript errors
npm run lint     # eslint-plugin-n8n-nodes-base clean
```

Then run the manual test checklist from [08 — Testing locally](08-testing-locally.md).

## Troubleshooting quick reference

| Symptom | Likely cause / fix |
|---------|--------------------|
| Node doesn't appear in n8n | `n8n` key paths wrong, or package not rebuilt / not linked into `~/.n8n/custom`. |
| `Could not find node type` | Compiled `.js` path mismatch in `package.json` `n8n.nodes`. |
| Icon missing | SVG not copied to `dist/` (run `gulp build:icons`), or `icon: 'file:...'` filename mismatch. |
| Credential test fails | Wrong `baseURL`/`url`, or the secret isn't injected by `authenticate`. |
| Credential not applied at runtime | Programmatic node used `httpRequest` instead of `httpRequestWithAuthentication`, or wrong credential `name`. |
| Expression not resolving | Read the parameter with the correct item index; check `noDataExpression` isn't blocking it. |
| Output items not linked | Missing `constructExecutionMetaData` / `pairedItem`. |
| Lint errors block publish | Run `npm run lintfix`; for the known credential `documentationUrl` rule conflict, see [06 — Credentials](06-credentials-and-auth.md). |
| Changes not reflected | Rebuild and restart n8n (Methods B/C in chapter 08 don't hot-reload). |
| TS deprecation: `moduleResolution=node10` | Harmless under TS 5.x; or set `moduleResolution: "node16"`/`"bundler"`. |

## References

- Creating nodes overview — https://docs.n8n.io/integrations/creating-nodes/overview/
- Declarative tutorial — https://docs.n8n.io/integrations/creating-nodes/build/declarative-style-node/
- Programmatic tutorial — https://docs.n8n.io/integrations/creating-nodes/build/programmatic-style-node/
- Node base file reference — https://docs.n8n.io/integrations/creating-nodes/build/reference/
- Submit community nodes — https://docs.n8n.io/integrations/creating-nodes/deploy/submit-community-nodes/
- Starter template — https://github.com/n8n-io/n8n-nodes-starter
- Creator portal (verification) — https://creators.n8n.io/nodes
- `n8n-workflow` types — https://github.com/n8n-io/n8n/tree/master/packages/workflow

You've reached the end of the English guide. The Turkish version lives in
[`../tr`](../tr). The runnable package is in [`../../example-node`](../../example-node).
