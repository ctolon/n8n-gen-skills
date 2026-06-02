# TypeScript Style — n8n Community Nodes

Style rules for TypeScript in n8n node packages. These complement
[`n8n-node-reference.md`](./n8n-node-reference.md) and the
`eslint-plugin-n8n-nodes-base` rulesets. Keep changes consistent with the surrounding
file.

## Imports

- Import **types** with `import type { ... } from 'n8n-workflow'`. Import **values**
  (runtime classes/enums like `NodeOperationError`, `NodeApiError`) with a normal
  `import { ... } from 'n8n-workflow'`.
- Don't import `NodeConnectionType` just to write `[NodeConnectionType.Main]` — the
  lint plugin prefers the literal `inputs: ['main']`, so the import is usually
  unnecessary and will trip `no-unused-vars`.
- Keep imports sorted/grouped; one symbol per concern.

## Types

- `tsconfig` is `strict: true`. No implicit `any`; `noUnusedLocals` is on — remove
  dead imports/vars.
- Type `getNodeParameter` results explicitly: `as string`, `as number`, `as boolean`,
  `as IDataObject`. For collections, cast to a small inline interface:
  `as { firstName?: string; lastName?: string }`.
- Use `IDataObject` (not `any`) for loose JSON objects. Confine unavoidable `any` to
  the narrowest scope and cast immediately.
- In `catch (error)`, treat it as `unknown`/`Error`: `(error as Error).message`.

## Async & control flow

- `execute`/`poll`/`webhook` are `async`; always `await` helper HTTP calls.
- Use `httpRequestWithAuthentication.call(this, credName, options)` (note `.call(this,
  …)`) so `this` context is preserved.
- One `try/catch` per item iteration; `continue` after pushing an error item when
  `continueOnFail()`.

## Formatting

- Tabs for indentation (matches the n8n starter), single quotes, trailing commas,
  semicolons. Run `npm run format` (Prettier) and `npm run lintfix`.
- Keep `description` objects declarative and readable; group related properties; put
  optional fields in a `collection`.

## Do / Don't

- ✅ `return [returnData];` (2-D array) from `execute`.
- ✅ `default` on every `INodeProperties`.
- ✅ Meaningful errors via `NodeOperationError` / `NodeApiError` with `{ itemIndex }`.
- ❌ No `console.log` of credentials or payloads in committed code.
- ❌ No new runtime dependencies unless essential (hurts verification).
- ❌ Don't widen scope beyond n8n node files.
