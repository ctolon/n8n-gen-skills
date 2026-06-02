# AGENTS.md — n8n Community Node Package

This repository is an **n8n community node package** (`n8n-nodes-*`). You build and
maintain custom n8n nodes in TypeScript. Work only on n8n custom-node code — do not add
unrelated tooling. Never invent n8n APIs, property types, or helper names that aren't
listed here; if the target API is unclear, research its real docs or ask.

Reusable **skills** live in `.agents/skills/` (repo-shared, progressive disclosure):
`n8n-new-node`, `n8n-add-operation`, `n8n-new-trigger`, `n8n-verify-publish`. Codex
loads a skill's full `SKILL.md` when its description matches your intent (or invoke it
explicitly).

## How to work
1. **Research the API first** — exact endpoint(s): method, URL, auth, required/optional
   params, request/response schema, errors, rate limits, pagination. Don't guess.
2. **Plan**: one node per logical API group; reuse existing nodes/credentials; pick
   declarative (default) vs programmatic (only when needed) and justify programmatic.
3. **Implement** following existing files as templates.
4. **Verify**: `npm run build` and `npm run lint` must pass (`npm run lintfix` to
   auto-fix). Fix every error before reporting done.
5. **Document**: update `README.md` (operations, scopes) minimally.

## Project layout & package.json
```
nodes/<Node>/<Node>.node.ts (+ <Node>.node.json + <name>.svg)
credentials/<Name>.credentials.ts
package.json   # `n8n` key registers COMPILED dist/*.js paths
```
`package.json` requires: `name` starting `n8n-nodes-`; `keywords` with
`n8n-community-node-package`; `files: ["dist"]`; and
`"n8n": { "n8nNodesApiVersion": 1, "credentials": ["dist/credentials/X.credentials.js"],
"nodes": ["dist/nodes/X/X.node.js"] }`.

## Two styles
- **Declarative** (preferred, REST): no `execute()`; operations/fields carry a
  `routing` object; uses `requestDefaults`.
- **Programmatic**: `async execute()`; build requests yourself. Use only for pagination
  loops, branching, response reshaping, chained calls, or non-HTTP work.

## INodeTypeDescription fields & allowed values
`displayName` (Title Case) · `name` (camelCase) · `icon` (`'file:x.svg'` | `'fa:cloud'`)
· `group` (`'trigger'|'input'|'output'|'transform'|'organization'`) · `version` (number)
· `subtitle` (expression) · `description` · `defaults: { name }` ·
`inputs`/`outputs` (use `['main']` literal; triggers `inputs: []`) ·
`credentials: [{ name, required }]` · `requestDefaults: { baseURL, headers }`
(declarative) · `usableAsTool` (AI tool) · `polling` (polling trigger) · `webhooks`
(webhook trigger) · `properties`.
`NodeConnectionType` enum: `Main` + AI types (`AiAgent, AiChain, AiDocument, AiEmbedding,
AiLanguageModel, AiMemory, AiOutputParser, AiRetriever, AiTextSplitter, AiTool,
AiVectorStore`) — but prefer the `'main'` literal for regular nodes.
`.node.json` codex: `node`, `nodeVersion`, `codexVersion`, `categories`, `resources`.

## INodeProperties (every property needs displayName, name, type, default)
Types: `string` (`typeOptions: { password, rows }`) · `number`
(`{ minValue, maxValue, numberPrecision }`) · `boolean` · `options` · `multiOptions`
(`default: []`) · `collection` (optional group, `default: {}`) · `fixedCollection`
(`typeOptions: { multipleValues: true }`) · `dateTime` · `json` · `color` ·
`resourceLocator` (`modes`, `extractValue`) · `notice` · `hidden` · `credentialsSelect`.
`displayOptions: { show: { resource: ['x'], operation: ['get'], '@version': [2] }, hide }`.
`noDataExpression: true` on `resource`/`operation`. Dynamic options:
`typeOptions: { loadOptionsMethod: 'getX' }` + `methods.loadOptions.getX`.

## Declarative routing
```ts
routing: { request: { method, url: '=/p/{{$value}}', qs: { q: '={{$value}}' }, body, headers },
  output: { postReceive: [{ type: 'rootProperty', properties: { property: 'data' } }] },
  operations: { pagination } }
```
Expressions: `={{$value}}`, `={{$parameter["x"]}}`, `={{$credentials.x}}`, `={{$json.x}}`.

## Programmatic execute()
```ts
async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
  const items = this.getInputData();
  const returnData: INodeExecutionData[] = [];
  const resource = this.getNodeParameter('resource', 0) as string;
  for (let i = 0; i < items.length; i++) {
    try {
      const v = this.getNodeParameter('city', i) as string;
      const options: IHttpRequestOptions = { method: 'GET', baseURL: '...', url: '/x', qs: { q: v }, json: true };
      const res = await this.helpers.httpRequestWithAuthentication.call(this, 'myApi', options) as IDataObject;
      returnData.push(...this.helpers.constructExecutionMetaData(
        this.helpers.returnJsonArray(res), { itemData: { item: i } }));
    } catch (error) {
      if (this.continueOnFail()) { returnData.push(...this.helpers.constructExecutionMetaData(
        this.helpers.returnJsonArray({ error: (error as Error).message }), { itemData: { item: i } })); continue; }
      throw error;
    }
  }
  return [returnData];
}
```
Helpers: `getInputData`, `getNodeParameter(name,i,default?)`, `getNode`,
`getCredentials(name)`, `helpers.httpRequest`, `helpers.httpRequestWithAuthentication`,
`helpers.returnJsonArray`, `helpers.constructExecutionMetaData`, `continueOnFail`,
`getWorkflowStaticData('node')`. Loop ALL items; read per-item params at `i`; preserve
item linking; return 2-D array (`[returnData]`, one inner array per output).

## Credentials
```ts
export class WeatherApi implements ICredentialType {
  name = 'weatherApi'; displayName = 'Weather API'; documentationUrl = 'https://...';
  properties: INodeProperties[] = [{ displayName: 'API Key', name: 'apiKey', type: 'string',
    typeOptions: { password: true }, default: '' }];
  authenticate: IAuthenticateGeneric = { type: 'generic', properties: { qs: { appid: '={{$credentials.apiKey}}' } } };
  test: ICredentialTestRequest = { request: { baseURL: 'https://...', url: '/me' } };
}
```
`authenticate.properties`: `qs` | `headers` | `body` | `auth: { username, password }`.
Bearer: `headers: { Authorization: '=Bearer {{$credentials.apiKey}}' }`. OAuth2:
`extends = ['oAuth2Api']` + hidden `grantType/authUrl/accessTokenUrl/scope/
authQueryParameters/authentication`. Other `extends`: `oAuth1Api, httpBasicAuth,
httpHeaderAuth, httpQueryAuth`.

## Triggers/webhooks
Polling: `group: ['trigger']`, `polling: true`, `inputs: []`, `async poll(this:
IPollFunctions)`, `getWorkflowStaticData` cursor, return `null` when nothing new.
Webhook: `webhooks: [{ name:'default', httpMethod:'POST', responseMode:'onReceived',
path:'webhook' }]`, `webhookMethods.default.{checkExists,create,delete}`, `async
webhook(this: IWebhookFunctions)`.

## Errors
`throw new NodeOperationError(this.getNode(), msg, { itemIndex })` (config/input);
`throw new NodeApiError(this.getNode(), error, { itemIndex })` (API). Honour
`continueOnFail()` (push an `{ error }` item). Surface the API's real error message.

## Build / lint / conventions
```bash
npm run build   # rimraf dist && tsc && gulp build:icons — no TS errors
npm run lint    # eslint-plugin-n8n-nodes-base — must be clean
npm run lintfix # auto-fix ordering/casing
```
Lint rules: operations/options **alphabetical by name**; `action`/labels **sentence
case**; `inputs/outputs` use `['main']` literal; every property has `default`; `name`
camelCase, `displayName` Title Case, package `n8n-nodes-…`. Credential
`documentationUrl`: the `*-miscased` vs `*-not-http-url` rules can conflict — keep the
full URL and disable `n8n-nodes-base/cred-class-field-documentation-url-miscased` for
`credentials/**`, or omit the field.

## Toolchain (`@n8n/node-cli`, preferred for verification)
Scripts: `n8n-node build` | `dev` (n8n on :5678) | `lint` (`--fix`) | `release` |
`prerelease`. devDeps: `@n8n/node-cli`, eslint 9 (flat config), prettier, release-it,
typescript 5. Pre-publish scan: `npx @n8n/scan-community-package n8n-nodes-PACKAGE`.

## UI elements (extended) & hints
Also: `filter` (`typeOptions.filter`), `assignmentCollection`, `resourceMapper`
(`typeOptions.resourceMapper: { resourceMapperMethod, mode: 'add'|'update'|'upsert',
fieldWords, addAllFields, multiKeyMatch, supportAutoMap }`), `html` (`editor:
'htmlEditor'`), `json`, string `requiresDataPath: 'single'|'multiple'`. Hints: parameter
`hint`; node `description.hints: [{ message, type: 'info'|'warning'|'danger', location,
whenToDisplay, displayCondition }]`. resourceLocator modes id/url/list with
`validation`/`extractValue`/`searchListMethod` (+ `searchable`).

## methods container
`methods.loadOptions.<fn>(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]>`
(`loadOptionsMethod`); `methods.listSearch.<fn>` (`searchListMethod`, returns `{ results:
[{ name, value }] }`); `methods.resourceMapping.<fn>` (`resourceMapperMethod`).

## HTTP options (extended)
`httpRequest`/`httpRequestWithAuthentication` options also include: `auth`, `arrayFormat`
('indices'|'brackets'|'repeat'|'comma'), `returnFullResponse`, `encoding`
('arraybuffer'|'blob'|'document'|'json'|'text'|'stream'), `timeout`,
`skipSslCertificateValidation`, `proxy`, `disableFollowRedirect`. No paginated helper —
loop manually.

## Versioned nodes (programmatic only)
Base `MyNode.node.ts` extends `VersionedNodeType` (metadata + `defaultVersion`, no
logic); `v1/`, `v2/` folders each implement `INodeType`; map `{ 1: new V1(), 2: new
V2() }`. Not available for declarative nodes.

## AI tools
`usableAsTool: true` exposes a node to the AI Agent. Param values can use
`$fromAI(key, description?, type?, defaultValue?)` — key 1–64 chars `[a-zA-Z0-9_-]`,
type `string|number|boolean|json`; only in tools connected to an AI Agent.

## Verification hard requirements
- **No external runtime dependencies**; **no filesystem or env access** (data via
  parameters only); use built-in HTTP helpers.
- **Never mutate incoming items** — clone before changing (input is shared). Reuse field
  `name`/`value` across operations to preserve user data.
- One third-party service per package; no Logic/Flow nodes; no duplicating existing
  nodes. **English only**. **MIT** license; npm `repository` matches the GitHub repo.
- Validate with the `n8n-node` CLI + `npx @n8n/scan-community-package …`. **From
  2026-05-01, publish via a GitHub Action with npm provenance.**

## Binary data
Item shape: `{ json, binary: { <prop>: <binaryData> } }` (default prop `data`). Attach:
`newItem.binary.data = await this.helpers.prepareBinaryData(buffer, 'file.pdf')` (copy
existing first via `Object.assign`). Read: `const b = this.helpers.assertBinaryData(i,
'data')`, then `b.id ? await this.helpers.getBinaryStream(b.id) : Buffer.from(b.data,
BINARY_ENCODING)`.

## Pagination
Programmatic: loop until the API's next-cursor field is empty, appending to `returnData`;
respect 429/`Retry-After`. Declarative `routing.operations.pagination` exists but its
config is API-specific — prefer the programmatic loop when unsure.

## Testing & local run
No `n8n-node test` command exists. Test = `n8n-node lint` (node-linter) + run locally
(`n8n-node dev`, or `~/.n8n/custom` + `npm link`, or Docker) + manual checklist (node
appears, credential `test` ok, multi-item, continueOnFail). Scan before publish:
`npx @n8n/scan-community-package`.

## Hard rules
Prefer declarative; one node per API group; research the API before coding; keep the
dependency list empty; mask secrets (`password: true`) and never log/output them;
`npm run build`/`n8n-node build` and lint must pass before done.
