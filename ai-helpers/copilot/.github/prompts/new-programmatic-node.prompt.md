---
mode: 'agent'
description: 'Scaffold a new programmatic-style n8n node with an execute() method'
---

# New programmatic n8n node

Create a new **programmatic-style** n8n node (with `async execute()`) for the API I
describe. Only use this style if the logic needs it (pagination loops, branching,
response reshaping, chained calls, binary/non-HTTP). If a plain REST mapping suffices,
tell me to use the declarative prompt instead.

Follow `.github/copilot-instructions.md` and `.github/instructions/n8n-nodes.instructions.md`.

Steps:
1. Confirm the endpoint(s): method, path, params, auth, response, pagination, errors.
2. Create `nodes/<Node>/<Node>.node.ts`: `INodeTypeDescription` with properties that
   carry **no `routing`**, plus `async execute()`.
3. In `execute()`: `getInputData()`, read `resource`/`operation` at index 0, loop items,
   read per-item params at index `i`, build `IHttpRequestOptions`, call
   `this.helpers.httpRequestWithAuthentication.call(this, '<cred>', options)`, wrap output
   with `constructExecutionMetaData(returnJsonArray(...), { itemData: { item: i } })`,
   honour `continueOnFail()`, and `return [returnData]`.
4. Errors: `NodeOperationError` (config/input) and `NodeApiError` (API), with `{ itemIndex }`.
5. Create `.node.json`, placeholder `.svg`, credential if needed; register in
   `package.json` `n8n.nodes`.
6. Run `npm run build` and `npm run lint`; fix all errors.

Output the created/edited files and the build+lint result.
