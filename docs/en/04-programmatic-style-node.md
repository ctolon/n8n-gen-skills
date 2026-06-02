# 04 — Build a Programmatic-Style Node

The **programmatic** style gives you a full `async execute()` method: you read the
input items, build and send the request yourself, transform the response, and handle
errors. Use it when the declarative routing engine can't express your logic
(pagination loops, branching, response reshaping, multiple chained calls, non-HTTP
work).

We rebuild the same weather lookup as **Weather Tool**. Full file:
[`../../example-node/nodes/WeatherTool/WeatherTool.node.ts`](../../example-node/nodes/WeatherTool/WeatherTool.node.ts).

## Step 1 — Imports

```typescript
import type {
  IDataObject,
  IExecuteFunctions,
  IHttpRequestOptions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
} from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
```

- **`IExecuteFunctions`** — the `this` context inside `execute()`; your gateway to
  parameters, input data, helpers, and credentials.
- **`INodeExecutionData`** — the item shape (`{ json, binary?, pairedItem? }`).
- **`IHttpRequestOptions`** — the typed request options object.
- **`NodeOperationError`** — throw this for user-facing errors (vs `NodeApiError`
  for upstream API failures).

## Step 2 — Description (UI only — no routing)

The `properties` look almost identical to the declarative node, but **without any
`routing`** — the `execute()` method reads these values instead.

```typescript
export class WeatherTool implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Weather Tool',
    name: 'weatherTool',
    icon: 'file:weatherTool.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
    description: 'Get current weather data from OpenWeatherMap (programmatic style)',
    defaults: { name: 'Weather Tool' },
    usableAsTool: true,
    inputs: ['main'],
    outputs: ['main'],
    credentials: [{ name: 'weatherApi', required: true }],
    properties: [
      { displayName: 'Resource', name: 'resource', type: 'options',
        noDataExpression: true,
        options: [{ name: 'Current Weather', value: 'currentWeather' }],
        default: 'currentWeather' },
      { displayName: 'Operation', name: 'operation', type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['currentWeather'] } },
        options: [{ name: 'Get', value: 'get',
          action: 'Get current weather for a city',
          description: 'Get the current weather for a city' }],
        default: 'get' },
      { displayName: 'City', name: 'city', type: 'string', required: true,
        default: '', placeholder: 'Istanbul',
        displayOptions: { show: { resource: ['currentWeather'], operation: ['get'] } } },
      { displayName: 'Units', name: 'units', type: 'options',
        options: [
          { name: 'Metric (°C)', value: 'metric' },
          { name: 'Imperial (°F)', value: 'imperial' },
          { name: 'Standard (K)', value: 'standard' },
        ],
        default: 'metric',
        displayOptions: { show: { resource: ['currentWeather'], operation: ['get'] } } },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    // Step 3
  }
}
```

## Step 3 — The `execute()` method, line by line

```typescript
async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
  // 1. Get every item from the previous node.
  const items = this.getInputData();
  const returnData: INodeExecutionData[] = [];

  // 2. Resource/operation are the same for all items — read once at index 0.
  const resource = this.getNodeParameter('resource', 0) as string;
  const operation = this.getNodeParameter('operation', 0) as string;

  // 3. Loop over every input item so the node works on a list.
  for (let i = 0; i < items.length; i++) {
    try {
      if (resource !== 'currentWeather' || operation !== 'get') {
        throw new NodeOperationError(
          this.getNode(),
          `The operation "${operation}" on resource "${resource}" is not supported`,
          { itemIndex: i },
        );
      }

      // 4. Read per-item parameters (index i resolves expressions per row).
      const city = this.getNodeParameter('city', i) as string;
      const units = this.getNodeParameter('units', i) as string;

      // 5. Build the request.
      const options: IHttpRequestOptions = {
        method: 'GET',
        baseURL: 'https://api.openweathermap.org',
        url: '/data/2.5/weather',
        qs: { q: city, units },
        json: true,
      };

      // 6. Send it WITH the credential applied automatically.
      const responseData = (await this.helpers.httpRequestWithAuthentication.call(
        this, 'weatherApi', options,
      )) as IDataObject;

      // 7. Wrap the response and preserve item linking.
      const executionData = this.helpers.constructExecutionMetaData(
        this.helpers.returnJsonArray(responseData),
        { itemData: { item: i } },
      );
      returnData.push(...executionData);
    } catch (error) {
      // 8. Honour the node's "Continue On Fail" toggle.
      if (this.continueOnFail()) {
        const executionData = this.helpers.constructExecutionMetaData(
          this.helpers.returnJsonArray({ error: (error as Error).message }),
          { itemData: { item: i } },
        );
        returnData.push(...executionData);
        continue;
      }
      throw error;
    }
  }

  // 9. Return a 2-D array: outer = outputs, inner = items.
  return [returnData];
}
```

### Key APIs explained

| Call | What it does |
|------|--------------|
| `this.getInputData()` | Returns `INodeExecutionData[]` from incoming connections. |
| `this.getNodeParameter(name, i)` | Reads a parameter, resolving expressions for item `i`. |
| `this.getNode()` | The current node (needed when constructing errors). |
| `this.helpers.httpRequestWithAuthentication.call(this, credName, options)` | Sends an HTTP request with the named credential injected. Use `this.helpers.httpRequest` for unauthenticated calls. |
| `this.helpers.returnJsonArray(data)` | Wraps plain JSON into `INodeExecutionData[]`. |
| `this.helpers.constructExecutionMetaData(data, { itemData })` | Adds `pairedItem` metadata so output items stay linked to their source item (critical for n8n's data mapping). |
| `this.continueOnFail()` | `true` if the user enabled "Continue On Fail" on the node. |

### Why the 2-D return value?

`execute()` returns `INodeExecutionData[][]`. The **outer** array is one entry per
**output** (most nodes have a single `main` output → `return [returnData]`). The
**inner** array is the list of items for that output. A node with two outputs (e.g.
IF-style) would return `[trueItems, falseItems]`.

## Step 4 — Error handling

- Throw **`NodeOperationError`** for problems with the node's own configuration or
  input (e.g. unsupported operation, missing field).
- Throw **`NodeApiError(this.getNode(), error, { itemIndex })`** when an HTTP/API call
  fails, so n8n shows the upstream error cleanly.
- Always check `this.continueOnFail()` and push an `{ error }` item instead of
  throwing when it's enabled — this lets users build resilient workflows.

## Declarative vs programmatic — when to pick which

Pick **declarative** unless you need one of these:

- Pagination that loops until a cursor is exhausted.
- Calling several endpoints and merging results in one operation.
- Heavy response reshaping before output.
- Conditional logic that decides *which* request to send at runtime.
- Working with binary data, files, or non-HTTP protocols.

Next: every property field and type in detail →
[05 — Properties reference](05-node-properties-reference.md).
