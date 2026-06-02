---
name: 'n8n Node Files'
description: 'Conventions for n8n node implementation files'
applyTo: 'nodes/**/*.ts'
---

# n8n node file rules

These apply to every `nodes/**/*.ts`. See `.github/copilot-instructions.md` for the
full reference.

## Structure
- One class implementing `INodeType` per file, exposing `description:
  INodeTypeDescription` (and `execute`/`poll`/`webhook` when needed).
- Use the **resource → operation → fields** pattern. `resource` and `operation` are
  `type: 'options'` with `noDataExpression: true`. Gate fields with
  `displayOptions.show`.
- `inputs: ['main']`, `outputs: ['main']` (string literals). Triggers use `inputs: []`
  and `group: ['trigger']`.

## Choose a style
- **Declarative** (default): no `execute()`; put requests in `routing.request`
  (method/url/qs/body/headers); set `requestDefaults: { baseURL, headers }`. Use
  `={{$value}}` expressions.
- **Programmatic**: `async execute()` only when declarative can't express it. Loop over
  `getInputData()`, read per-item params at index `i`, call
  `httpRequestWithAuthentication`, wrap output with
  `constructExecutionMetaData(returnJsonArray(...), { itemData: { item: i } })`, honour
  `continueOnFail()`, return `[returnData]`.

## Must-follow lint rules
- Operation/option arrays **alphabetical by `name`**.
- `action` and labels in **sentence case**.
- Every `INodeProperties` has a `default`.
- `name` camelCase; `displayName` Title Case.
- Errors: `NodeOperationError` (config/input) / `NodeApiError` (API), with `{ itemIndex }`.

## Don't
- Don't mix unrelated operations in one node (one node per API group).
- Don't invent property types or helpers not in the reference.
- Don't add an `execute()` to a declarative node, or `routing` to a programmatic field.
