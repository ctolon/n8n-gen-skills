---
name: n8n-new-node
description: Scaffold a new n8n node (declarative or programmatic) for a third-party API in an n8n-nodes-* package. Use when the user wants to add a node, integrate a new API endpoint group, or create a node file. Covers INodeTypeDescription, routing vs execute(), credentials, and build/lint verification.
---

# Create a new n8n node

Follow `AGENTS.md` in full. Build only n8n custom-node code; never invent n8n APIs.

1. **Confirm the endpoint(s)**: method, path, required/optional params, auth, response
   shape, errors, pagination. Don't invent endpoints — ask if unclear.
2. **Choose the style** and say why: declarative (default, REST) unless the logic needs
   programmatic (pagination loops, branching, response reshaping, chained calls,
   binary/non-HTTP).
3. **Create** `nodes/<Node>/<Node>.node.ts`:
   - Declarative: `INodeTypeDescription` with `requestDefaults`, `resource` + `operation`
     (`options`, `noDataExpression: true`), the request in the operation's
     `routing.request`, required fields with field-level `routing` + `={{$value}}`,
     optional fields in a `collection`.
   - Programmatic: same `description` but no `routing`; `async execute()` loops items,
     reads per-item params at `i`, calls `httpRequestWithAuthentication`, preserves item
     linking with `constructExecutionMetaData(returnJsonArray(...), { itemData: { item: i } })`,
     honours `continueOnFail()`, returns `[returnData]`.
4. **Create** `nodes/<Node>/<Node>.node.json` (codex) and a placeholder `<icon>.svg`.
5. **Credential**: if auth is needed, create `credentials/<Name>.credentials.ts`
   (`authenticate` generic + `test`).
6. **Register** compiled paths in `package.json` `n8n.nodes` / `n8n.credentials`.
7. **Verify**: `npm run build` (or `n8n-node build`) and lint must pass. Report the files,
   style chosen, and the result.
