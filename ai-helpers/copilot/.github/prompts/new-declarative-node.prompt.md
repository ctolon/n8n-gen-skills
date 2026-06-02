---
mode: 'agent'
description: 'Scaffold a new declarative-style n8n node for a REST API'
---

# New declarative n8n node

Create a new **declarative-style** n8n node for the API I describe (ask me for the API
name, base URL, the first endpoint, and the auth method if I didn't give them).

Follow `.github/copilot-instructions.md` and `.github/instructions/n8n-nodes.instructions.md`.

Steps:
1. Confirm the endpoint: method, path, required/optional params, auth, response shape.
   Don't invent endpoints — ask if unsure.
2. Create `nodes/<Node>/<Node>.node.ts` with `INodeTypeDescription`:
   `displayName`, `name` (camelCase), `icon: 'file:<icon>.svg'`, `group: ['transform']`,
   `version: 1`, `subtitle`, `defaults`, `inputs: ['main']`, `outputs: ['main']`,
   `credentials: [{ name, required: true }]`, `requestDefaults: { baseURL, headers }`.
3. Add a `resource` selector and an `operation` (both `options`, `noDataExpression: true`),
   put the request in the operation's `routing.request`.
4. Add required fields with field-level `routing.request.qs`/`body` using `={{$value}}`,
   and group optional fields in a `collection`.
5. Create `nodes/<Node>/<Node>.node.json` (codex) and a placeholder `<icon>.svg`.
6. If auth is needed, create the credential too (see `new`/credential conventions).
7. Register the compiled paths in `package.json` `n8n.nodes`.
8. Run `npm run build` and `npm run lint` (and `npm run lintfix`); fix all errors.

Output the created/edited files and the build+lint result.
