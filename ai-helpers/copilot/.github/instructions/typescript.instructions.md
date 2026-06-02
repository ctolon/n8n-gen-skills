---
name: 'TypeScript Style (n8n)'
description: 'TypeScript style for n8n node packages'
applyTo: '**/*.ts'
---

# TypeScript style for n8n nodes

Applies to all `.ts`. The project is `strict: true` with `noUnusedLocals`.

- Import **types** with `import type { … } from 'n8n-workflow'`; import runtime values
  (`NodeOperationError`, `NodeApiError`) normally. Don't import `NodeConnectionType`
  just to write `[NodeConnectionType.Main]` — prefer the `['main']` literal, so the
  import would be unused.
- Type `getNodeParameter` results explicitly (`as string`, `as number`, `as IDataObject`,
  or a small inline interface for collections). Avoid `any`; use `IDataObject` for loose
  JSON. In `catch (error)`, use `(error as Error).message`.
- `execute`/`poll`/`webhook` are `async`; `await` every helper HTTP call and use
  `httpRequestWithAuthentication.call(this, credName, options)`.
- Tabs, single quotes, semicolons, trailing commas. Run `npm run lintfix` and
  `npm run format`.
- Remove dead imports/vars (lint will fail otherwise). Keep diffs minimal and in the
  style of the surrounding file.
