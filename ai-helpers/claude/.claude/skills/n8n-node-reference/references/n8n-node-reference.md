# n8n Custom Node — Complete Reference (for AI agents)

Authoritative, self-contained reference for building n8n community nodes in
TypeScript. Scope is **only** n8n custom-node development. When a fact here is
ambiguous for a specific API, consult the API's docs — never invent endpoints,
fields, or n8n APIs that aren't listed here.

---

## 1. Project layout & `package.json`

```
n8n-nodes-<name>/
├── package.json          # metadata + the `n8n` key (REQUIRED)
├── tsconfig.json         # strict; outDir ./dist
├── gulpfile.js           # copies icons to dist (classic tsc+gulp toolchain)
├── .eslintrc.js          # extends eslint-plugin-n8n-nodes-base rulesets
├── index.js              # `module.exports = {};` (npm main; n8n ignores it)
├── credentials/<Name>.credentials.ts
└── nodes/<Name>/<Name>.node.ts (+ <Name>.node.json + <name>.svg)
```

The **`n8n` key** registers COMPILED files (paths point at `dist/…js`, not `.ts`):

```json
{
  "name": "n8n-nodes-weather",                       // MUST start with n8n-nodes-
  "keywords": ["n8n-community-node-package"],         // REQUIRED for community nodes
  "files": ["dist"],
  "n8n": {
    "n8nNodesApiVersion": 1,
    "credentials": ["dist/credentials/WeatherApi.credentials.js"],
    "nodes": ["dist/nodes/WeatherApi/WeatherApi.node.js"]
  },
  "peerDependencies": { "n8n-workflow": "*" }
}
```

Rules: keep runtime deps minimal; `n8n-workflow` is a peer/dev dep, never bundled.

---

## 2. Two node styles

- **Declarative** (preferred for REST APIs): no `execute()`. Each operation/field
  carries a `routing` object; n8n builds & sends the request. Uses `requestDefaults`.
- **Programmatic**: implement `async execute()`; build the request yourself with
  `this.helpers.httpRequest*`. Use only when declarative can't express the logic
  (pagination loops, branching, response reshaping, chained calls, binary/non-HTTP).

A node is a class implementing `INodeType` exposing `description: INodeTypeDescription`
(and `execute`/`poll`/`webhook` as needed).

---

## 3. `INodeTypeDescription` — every field & allowed values

| Field | Type / allowed values | Notes |
|-------|-----------------------|-------|
| `displayName` | string (Title Case) | UI title, e.g. `'Weather API'`. |
| `name` | string (camelCase) | internal id, e.g. `'weatherApi'`. |
| `icon` | `'file:icon.svg'` or `'fa:cloud'` | `file:` = bundled asset; `fa:` = Font Awesome. Can be `{ light, dark }`. |
| `group` | `string[]`: `'trigger'`, `'input'`, `'output'`, `'transform'`, `'organization'` | action nodes use `['transform']`; triggers `['trigger']`. |
| `version` | number or number[] | node version; bump on behaviour change. |
| `subtitle` | expression string | e.g. `'={{$parameter["operation"] + ": " + $parameter["resource"]}}'`. |
| `description` | string | one-line summary. |
| `defaults` | `{ name: string }` | default node name on canvas. |
| `inputs` | `['main']` (preferred literal) or `[NodeConnectionType.Main]` | triggers use `[]`. |
| `outputs` | `['main']` (+ more for multi-output) | order matters for `execute` 2-D return. |
| `outputNames` | string[] | labels for multiple outputs. |
| `credentials` | `[{ name, required?, displayOptions? }]` | references credential `name`. |
| `requestDefaults` | `{ baseURL, headers?, url? }` | declarative only; merged into every routing request. |
| `usableAsTool` | boolean | `true` exposes the node to AI Agent nodes as a tool. |
| `polling` | boolean | `true` for polling triggers (enables interval UI + `poll()`). |
| `webhooks` | `IWebhookDescription[]` | for webhook triggers (see §8). |
| `properties` | `INodeProperties[]` | the UI fields (see §5). |
| `codex` | object | optional inline categorisation (usually in `.node.json`). |

`NodeConnectionType` enum values (from `n8n-workflow`): `Main`, plus AI cluster types
`AiAgent`, `AiChain`, `AiDocument`, `AiEmbedding`, `AiLanguageModel`, `AiMemory`,
`AiOutputParser`, `AiRetriever`, `AiTextSplitter`, `AiTool`, `AiVectorStore`. For
ordinary nodes the ESLint plugin prefers the string literal `'main'`.

### `.node.json` (codex metadata)

```json
{
  "node": "n8n-nodes-base.weatherApi",
  "nodeVersion": "1.0",
  "codexVersion": "1.0",
  "categories": ["Miscellaneous"],
  "resources": {
    "credentialDocumentation": [{ "url": "" }],
    "primaryDocumentation": [{ "url": "" }]
  }
}
```

Common `categories`: `Analytics`, `Communication`, `Data & Storage`, `Development`,
`Finance & Accounting`, `Marketing`, `Productivity`, `Sales`, `Utility`,
`Miscellaneous`.

---

## 4. Resource → Operation → Fields pattern

Standard UX. `resource` and `operation` are `type: 'options'` with
`noDataExpression: true`. Fields are gated by `displayOptions.show`.

```typescript
{ displayName: 'Resource', name: 'resource', type: 'options', noDataExpression: true,
  options: [{ name: 'Current Weather', value: 'currentWeather' }],
  default: 'currentWeather' },
{ displayName: 'Operation', name: 'operation', type: 'options', noDataExpression: true,
  displayOptions: { show: { resource: ['currentWeather'] } },
  options: [{ name: 'Get', value: 'get', action: 'Get current weather',
             description: 'Get the current weather' }],
  default: 'get' },
```

---

## 5. `INodeProperties` — every `type`, `typeOptions`, `displayOptions`

Required keys on every property: `displayName`, `name`, `type`, `default`.

### Property `type` values

| `type` | Value shape | Key extras |
|--------|-------------|-----------|
| `string` | string | `typeOptions: { password: true }`, `{ rows: N }`. |
| `number` | number | `typeOptions: { minValue, maxValue, numberPrecision }`. |
| `boolean` | boolean | toggle. |
| `options` | single value | needs `options: [{ name, value, description?, action? }]`. |
| `multiOptions` | value[] | `default: []`. |
| `collection` | object of chosen sub-fields | optional fields group; `default: {}`, `placeholder`. |
| `fixedCollection` | `{ key: row[] }` | structured/repeatable; `typeOptions: { multipleValues: true }`. |
| `dateTime` | ISO string | picker. |
| `json` | string/object | JSON editor. |
| `color` | hex string | color picker. |
| `resourceLocator` | `{ mode, value }` | `modes: [...]` (list/id/url), `extractValue`. |
| `notice` | — | read-only banner; message goes in `displayName`. |
| `hidden` | any | non-editable carried value. |
| `credentialsSelect` | string | credential picker (rare). |

### `typeOptions`

`password`, `rows`, `minValue`, `maxValue`, `numberPrecision`, `multipleValues`
(collection/fixedCollection), `multipleValueButtonText`, `loadOptionsMethod`,
`loadOptionsDependsOn`, `searchListMethod` (resourceLocator list mode),
`resourceMapper`, `filter`, `sortable`, `editor` (e.g. `'json'`/`'htmlEditor'`/
`'codeNodeEditor'`).

> More element types (`filter`, `assignmentCollection`, `resourceMapper`, `html`,
> `requiresDataPath`) and node/parameter **hints** are documented in §14.

### `displayOptions`

```typescript
displayOptions: {
  show: { resource: ['x'], operation: ['get'], '@version': [2] }, // ALL must match
  hide: { advanced: [false] },
}
```

### `noDataExpression`

Set `true` on `resource`/`operation` and any fixed-choice field to remove the
expression toggle.

### Dynamic dropdowns (`loadOptions`)

```typescript
import type { ILoadOptionsFunctions, INodePropertyOptions } from 'n8n-workflow';
methods = {
  loadOptions: {
    async getItems(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
      const res = await this.helpers.httpRequestWithAuthentication.call(
        this, 'myApi', { url: 'https://api.example.com/items', json: true });
      return (res.items as Array<{id:string;name:string}>).map(i => ({ name: i.name, value: i.id }));
    },
  },
  listSearch: { /* searchListMethod handlers for resourceLocator */ },
};
```

---

## 6. Declarative routing

`routing` can sit on an operation option or on a field. n8n merges all routings into
one request, on top of `requestDefaults`.

```typescript
routing: {
  request: {
    method: 'GET',                 // GET/POST/PUT/PATCH/DELETE
    url: '=/path/{{$value}}',      // appended to requestDefaults.baseURL
    qs: { q: '={{$value}}' },      // query string
    body: { name: '={{$value}}' }, // request body
    headers: { 'X-Id': '={{$json.id}}' },
  },
  output: {
    postReceive: [
      { type: 'rootProperty', properties: { property: 'data' } },   // unwrap nested array
      { type: 'setKeyValue', properties: { /* ... */ } },
      { type: 'sort', properties: { key: 'name' } },
    ],
  },
  operations: {
    pagination: { /* offset/cursor pagination config */ },
  },
}
```

Expressions: `={{$value}}` (this field), `={{$parameter["x"]}}`, `={{$credentials.x}}`,
`={{$json.x}}`. A leading `=` makes the whole string an expression.

---

## 7. Programmatic `execute()`

```typescript
async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
  const items = this.getInputData();
  const returnData: INodeExecutionData[] = [];
  const resource = this.getNodeParameter('resource', 0) as string;
  const operation = this.getNodeParameter('operation', 0) as string;

  for (let i = 0; i < items.length; i++) {
    try {
      const value = this.getNodeParameter('city', i) as string;       // per-item
      const opt = this.getNodeParameter('limit', i, 50) as number;    // with default
      const options: IHttpRequestOptions = {
        method: 'GET', baseURL: 'https://api.example.com', url: '/x',
        qs: { q: value }, json: true,
      };
      const res = await this.helpers.httpRequestWithAuthentication.call(this, 'myApi', options);
      const out = this.helpers.constructExecutionMetaData(
        this.helpers.returnJsonArray(res as IDataObject), { itemData: { item: i } });
      returnData.push(...out);
    } catch (error) {
      if (this.continueOnFail()) {
        returnData.push(...this.helpers.constructExecutionMetaData(
          this.helpers.returnJsonArray({ error: (error as Error).message }),
          { itemData: { item: i } }));
        continue;
      }
      throw error;
    }
  }
  return [returnData];   // 2-D: outer = outputs, inner = items
}
```

### `IExecuteFunctions` helpers you may use

| Call | Purpose |
|------|---------|
| `this.getInputData()` | `INodeExecutionData[]` from inputs. |
| `this.getNodeParameter(name, i, default?)` | read a param (resolves expressions for item `i`). |
| `this.getNode()` | the node (for error constructors). |
| `this.getCredentials(name)` | raw credential object. |
| `this.helpers.httpRequest(options)` | unauthenticated HTTP. |
| `this.helpers.httpRequestWithAuthentication.call(this, credName, options)` | HTTP with credential applied. |
| `this.helpers.returnJsonArray(json)` | wrap JSON into items. |
| `this.helpers.constructExecutionMetaData(data, { itemData: { item: i } })` | preserve `pairedItem` linking. |
| `this.continueOnFail()` | honour the "Continue On Fail" toggle. |
| `this.getWorkflowStaticData('node')` | persistent per-node storage (triggers). |

`IHttpRequestOptions`: `method`, `url`, `baseURL`, `qs`, `body`, `headers`, `json`,
`timeout`, `returnFullResponse`, `encoding`, `auth`.

Always loop over every item. Always preserve item linking via
`constructExecutionMetaData`. Never read per-item values at index `0`.

---

## 8. Credentials

```typescript
export class WeatherApi implements ICredentialType {
  name = 'weatherApi';                 // referenced by nodes
  displayName = 'Weather API';
  documentationUrl = 'https://example.com/docs';   // see lint caveat in §10
  properties: INodeProperties[] = [
    { displayName: 'API Key', name: 'apiKey', type: 'string',
      typeOptions: { password: true }, default: '' },
  ];
  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: { qs: { appid: '={{$credentials.apiKey}}' } },
  };
  test: ICredentialTestRequest = {
    request: { baseURL: 'https://api.example.com', url: '/me' },
  };
}
```

`authenticate.properties` channels: `qs`, `headers`, `body`, `auth` (`{ username,
password }`). Examples:
- Header key: `headers: { 'X-API-Key': '={{$credentials.apiKey}}' }`
- Bearer: `headers: { Authorization: '=Bearer {{$credentials.apiKey}}' }`
- Basic: `auth: { username: '={{$credentials.username}}', password: '={{$credentials.password}}' }`

OAuth2 / built-ins via `extends`: `oAuth2Api`, `oAuth1Api`, `httpBasicAuth`,
`httpHeaderAuth`, `httpQueryAuth`. For OAuth2 set hidden props `grantType`,
`authUrl`, `accessTokenUrl`, `scope`, `authQueryParameters`, `authentication`.

`ICredentialTestRequest` may add `rules: [{ type: 'responseSuccessBody', properties:
{ key, value, message } }]`.

---

## 9. Trigger & webhook nodes

- **Polling:** `group: ['trigger']`, `polling: true`, `inputs: []`. Implement
  `async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null>`. Use
  `getWorkflowStaticData('node')` to store a cursor; return `null` when nothing new.
- **Webhook:** declare `webhooks: [{ name: 'default', httpMethod: 'POST',
  responseMode: 'onReceived', path: 'webhook' }]`. Implement
  `webhookMethods.default.{checkExists,create,delete}` (register/unregister with the
  external API using `getNodeWebhookUrl('default')`) and
  `async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData>` returning
  `{ workflowData: [this.helpers.returnJsonArray(this.getBodyData())] }`.
- **AI tool:** add `usableAsTool: true` to a normal action node (no extra method).

---

## 10. Errors, build, lint

### Errors
- `throw new NodeOperationError(this.getNode(), message, { itemIndex })` — config/input.
- `throw new NodeApiError(this.getNode(), error, { itemIndex })` — upstream API failure.
- When `this.continueOnFail()`, push an `{ error }` item with the right `itemData`
  instead of throwing. Surface meaningful API error messages, not "Request failed".

### Commands
```bash
npm run build    # rimraf dist && tsc && gulp build:icons  (no TS errors)
npm run lint     # eslint-plugin-n8n-nodes-base (must be clean)
npm run lintfix  # auto-fix
npm run dev      # watch (classic) OR n8n-node dev (launches n8n on :5678)
```

### Lint rules to obey (eslint-plugin-n8n-nodes-base)
- Operations/options **alphabetical by `name`**.
- `action`/display text in **sentence case**.
- Use **`inputs: ['main']` / `outputs: ['main']`** string literals (not the enum) on
  regular nodes.
- Every property needs a `default`.
- Credential `documentationUrl`: the `*-miscased` and `*-not-http-url` rules can
  **conflict** on a full https URL. Fix by keeping the full URL and disabling
  `n8n-nodes-base/cred-class-field-documentation-url-miscased` for `credentials/**`
  in `.eslintrc.js`, or omit the field.
- `name` camelCase; `displayName` Title Case; package `n8n-nodes-…`.

---

## 11. Naming conventions

| Thing | Rule | Example |
|-------|------|---------|
| package | `n8n-nodes-<x>` | `n8n-nodes-weather` |
| node class/file | PascalCase + `.node.ts` | `WeatherApi.node.ts` |
| node `name` | camelCase | `weatherApi` |
| node `displayName` | Title Case | `Weather API` |
| credential class/file | PascalCase + `.credentials.ts` | `WeatherApi.credentials.ts` |
| icon | SVG, lowerCamel filename | `weatherApi.svg` |

---

## 12. Hard rules for agents

1. Stay in scope: only n8n custom-node code. Do not scaffold unrelated tooling.
2. Prefer declarative; switch to programmatic only with a concrete reason.
3. Never invent n8n APIs, property types, or helper names not in this reference.
4. Research the target API's real endpoints/auth/errors before coding; don't guess.
5. After any change: `npm run build` and `npm run lint` must pass before you're done.
6. Preserve item linking and honour `continueOnFail` in every `execute()`.
7. Keep secrets masked (`password: true`); never log or output credential values.

See also `n8n-best-practices.md` (verification rules, data-mutation, dependency policy).

---

## 13. Toolchain: classic vs `@n8n/node-cli` (modern, preferred)

Two valid toolchains. The example uses the classic one; the **`@n8n/node-cli` is what
n8n verification expects** for new packages.

| | Classic (`tsc` + `gulp`) | Modern (`@n8n/node-cli`) |
|---|---|---|
| build | `rimraf dist && tsc && gulp build:icons` | `n8n-node build` |
| dev | `tsc --watch` | `n8n-node dev` (launches n8n on :5678, hot reload) |
| lint | `eslint …` (eslint 8 + `.eslintrc.js`) | `n8n-node lint` (eslint 9 flat config) |
| lint fix | `eslint … --fix` | `n8n-node lint --fix` |
| release | `release-it` | `n8n-node release` (`n8n-node prerelease` in `prepublishOnly`) |

Modern `package.json` scripts:
```json
"scripts": {
  "build": "n8n-node build", "dev": "n8n-node dev",
  "lint": "n8n-node lint", "lint:fix": "n8n-node lint --fix",
  "release": "n8n-node release", "prepublishOnly": "n8n-node prerelease"
},
"devDependencies": { "@n8n/node-cli": "*", "eslint": "9.x", "prettier": "3.x",
  "release-it": "20.x", "typescript": "5.x" }
```
Pre-publish scan (verification gate): `npx @n8n/scan-community-package n8n-nodes-PACKAGE`.
Publishing: `n8n-node release` tags the version; from **2026-05-01** all community nodes
must be published via a **GitHub Action with npm provenance** (`npm publish
--provenance`, OIDC trusted publishing). See `ai-helpers/scaffolding/`.

---

## 14. UI elements (extended) & node hints

Beyond §5, these property `type`s / `typeOptions` exist:

| Element | Notes |
|---------|-------|
| `filter` | data matching; `typeOptions.filter: { caseSensitive, typeValidation }`. |
| `assignmentCollection` | drag-drop name/value pairs; `default: {}`. |
| `resourceMapper` | schema-based field mapping (see below). |
| `html` | HTML editor: `typeOptions: { editor: 'htmlEditor' }`. |
| `json` | JSON editor (`type: 'json'`). |
| `string` w/ `requiresDataPath: 'single' \| 'multiple'` | field expects a data-path. |

`resourceMapper` config:
```typescript
typeOptions: { resourceMapper: {
  resourceMapperMethod: 'getMappingColumns',   // a methods.resourceMapping handler
  mode: 'add' | 'update' | 'upsert',
  fieldWords?: { singular, plural }, addAllFields?: boolean,
  multiKeyMatch?: boolean, supportAutoMap?: boolean,
  matchingFieldsLabels?: { title, description, hint } } }
```

`resourceLocator` modes (extended):
```typescript
modes: [
  { displayName: 'ID', name: 'id', type: 'string', validation: [...] },
  { displayName: 'URL', name: 'url', type: 'string', extractValue: { type: 'regex', regex: '...' } },
  { displayName: 'List', name: 'list', type: 'list',
    typeOptions: { searchListMethod: 'searchItems', searchable: true } },
]
```

**Hints** (guide users):
- Parameter hint: add `hint: 'text'` to a property.
- Node hints: `description.hints: [{ message, type: 'info'|'warning'|'danger',
  location, whenToDisplay, displayCondition }]`.
- Dynamic hints (programmatic): return a `NodeExecutionOutput` carrying a hints array.

---

## 15. `methods` container

```typescript
methods = {
  loadOptions: {                         // for type:'options' typeOptions.loadOptionsMethod
    async getItems(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> { /* ... */ },
  },
  listSearch: {                          // for resourceLocator list mode (searchListMethod)
    async searchItems(this: ILoadOptionsFunctions /* filter? paginationToken? */) { /* return { results: [{ name, value }] } */ },
  },
  resourceMapping: {                     // for resourceMapper (resourceMapperMethod)
    async getMappingColumns(this: ILoadOptionsFunctions) { /* return { fields: [...] } */ },
  },
};
```
`loadOptions` is the most common and is fully documented; `listSearch`/`resourceMapping`
pair with the `searchListMethod`/`resourceMapperMethod` referenced in §14.

---

## 16. HTTP request options (extended)

`this.helpers.httpRequest(options)` and
`this.helpers.httpRequestWithAuthentication.call(this, 'cred', options)` accept:
`url` (required), `method` (GET default), `headers`, `qs`, `body`
(object/string/Buffer/FormData/URLSearchParams), `auth: { username, password }`,
`arrayFormat` (`'indices'|'brackets'|'repeat'|'comma'`), `returnFullResponse`
(→ `{ body, headers, statusCode, statusMessage }`), `encoding`
(`'arraybuffer'|'blob'|'document'|'json'|'text'|'stream'`), `timeout`,
`skipSslCertificateValidation`, `proxy` (`{ host, port, auth? }`),
`disableFollowRedirect`, `json`. There is **no** built-in paginated helper — loop
manually for pagination in programmatic nodes.

---

## 17. Versioned nodes (programmatic only)

Full versioning is **not available for declarative nodes**. Structure:
```
nodes/MyNode/
├── MyNode.node.ts        # base: extends VersionedNodeType, metadata only (no logic)
├── v1/MyNode.v1.node.ts  # implements INodeType
└── v2/MyNode.v2.node.ts  # implements INodeType
```
```typescript
import { VersionedNodeType } from 'n8n-workflow';
export class MyNode extends VersionedNodeType {
  constructor() {
    const baseDescription = {                  // INodeTypeBaseDescription — metadata only
      displayName: 'My Node', name: 'myNode', icon: 'file:icon.svg',
      group: ['transform'], defaultVersion: 2, description: 'My node',
    };
    const nodeVersions = {                     // version → INodeType instance
      1: new MyNodeV1(), 2: new MyNodeV2(),
    };
    super(nodeVersions, baseDescription);      // note the order: (nodeVersions, description)
  }
}
```
Old workflows keep their saved version; new workflows get `defaultVersion`. For minor
in-version changes, gate fields with `displayOptions.show: { '@version': [2] }`.

---

## 18. AI tools — `$fromAI` & `usableAsTool`

Add `usableAsTool: true` to expose an action node to the AI Agent. Inside a node used as
a tool, a parameter value can be filled by the model with `$fromAI`:
```
$fromAI(key, description?, type?, defaultValue?)
```
- `key`: 1–64 chars, only `[a-zA-Z0-9_-]`.
- `type`: `string` | `number` | `boolean` | `json` (default `string`).
- Only available for tools connected to an AI Agent node.

```
={{ $fromAI("city", "City to look up", "string", "Istanbul") }}
={{ $fromAI("count", "How many results", "number", 5) }}
```

---

## 19. Error constructor signatures (exact)

```typescript
new NodeApiError(node: INode, errorResponse: JsonObject, options?: NodeApiErrorOptions)
new NodeOperationError(node: INode, error: Error | string | JsonObject,
  options?: { message?: string; description?: string; itemIndex?: number })
```
Use `NodeApiError` for HTTP/API/auth/rate-limit/service failures; `NodeOperationError`
for validation/config/missing-parameter/transform errors. Always pass `{ itemIndex }`
when processing items so n8n links the error to the right row.

---

## 20. Binary data

An item can carry binary data alongside `json`: `{ json: {...}, binary: { <prop>:
<binaryData> } }` (default property name is `data`).

**Attach/return binary** — `prepareBinaryData(buffer | stream, fileName?)`:
```typescript
const newItem: INodeExecutionData = { json: {}, binary: {} };
if (item.binary) Object.assign(newItem.binary!, item.binary);   // preserve existing
newItem.binary!.data = await this.helpers.prepareBinaryData(buffer, 'report.pdf');
```

**Read incoming binary** — `assertBinaryData(itemIndex, propertyName)` returns the
binary metadata (`id?`, `data`, `mimeType`, `fileName`); get the bytes via the stream
(when stored by id) or by decoding the inline base64:
```typescript
import { BINARY_ENCODING } from 'n8n-workflow';
const binaryData = this.helpers.assertBinaryData(i, 'data');     // throws if missing
const buffer = binaryData.id
  ? await this.helpers.getBinaryStream(binaryData.id)            // streamed
  : Buffer.from(binaryData.data, BINARY_ENCODING);              // inline
```
For sending files in an HTTP request, pass a `Buffer` as `body` with the right headers,
or use `encoding: 'arraybuffer'` on the response to receive binary (§16).

---

## 21. Pagination

**Programmatic** — loop until the API signals no more pages, appending to `returnData`:
```typescript
let cursor: string | undefined;
do {
  const res = await this.helpers.httpRequestWithAuthentication.call(this, 'myApi', {
    method: 'GET', baseURL: 'https://api.example.com', url: '/items',
    qs: { cursor, limit: 100 }, json: true,
  }) as IDataObject;
  for (const row of res.data as IDataObject[]) {
    returnData.push(...this.helpers.constructExecutionMetaData(
      this.helpers.returnJsonArray(row), { itemData: { item: i } }));
  }
  cursor = (res.nextCursor as string) || undefined;   // adapt to the API's paging field
} while (cursor);
```
Respect rate limits (back off on HTTP 429 / `Retry-After`). **Declarative** nodes can
paginate via `routing.operations.pagination`, but its exact config is API-specific and
not fully documented — when in doubt, use the programmatic loop above.

---

## 22. Testing & local run

n8n does **not** ship a unit-test command for community nodes — `n8n-node` has
`new`/`build`/`dev`/`lint`/`release` only. "Testing a node" means:
1. **Lint (node-linter):** `n8n-node lint` (or `npm run lint`) — must be clean.
2. **Run locally:** `n8n-node dev` (launches n8n on :5678 with hot reload), or build and
   link into `~/.n8n/custom` (`npm run build` → `npm link` → in `~/.n8n/custom`:
   `npm link n8n-nodes-<x>` → `n8n start`), or a Docker image with the package under
   `~/.n8n/custom`.
3. **Manual checklist:** node appears in search with its icon; credential `test`
   succeeds; happy path returns expected JSON; multiple input items each processed;
   "Continue On Fail" yields an `{ error }` item; expressions resolve per item.
4. **Scan before publishing:** `npx @n8n/scan-community-package n8n-nodes-<x>`.

You *may* add your own Jest setup to unit-test pure helper functions (e.g. response
mappers) — that's optional and not required by n8n, but if you do, keep it as a
dev-only concern and don't add runtime dependencies.
