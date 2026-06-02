---
name: n8n-programmatic-node
description: Build a programmatic-style n8n node with an async execute() method. Use when declarative routing can't express the logic — pagination loops, branching, response reshaping, chained calls, or binary/non-HTTP work. Covers execute(), item loops, getNodeParameter, httpRequestWithAuthentication, item linking, and error handling.
---

# Build a programmatic-style n8n node

Use this style only when declarative routing is insufficient. You write `execute()` and
make the request yourself. Full reference: `.claude/skills/n8n-node-reference/references/n8n-node-reference.md`.

## Steps

1. **Create** `nodes/<Node>/<Node>.node.ts` with the same `description` as a
   declarative node — but the properties carry **no `routing`**.
2. **Implement `execute()`**: get input items, read `resource`/`operation` once at
   index 0, loop over items, read per-item params at index `i`, build
   `IHttpRequestOptions`, call `httpRequestWithAuthentication`, wrap output with
   `constructExecutionMetaData`, honour `continueOnFail()`, and `return [returnData]`.
3. **Errors**: `NodeOperationError` (config/input) and `NodeApiError` (API), both with
   `{ itemIndex }`. Surface the API's real error message.
4. **Register** in `package.json` `n8n.nodes`; **verify** with `npm run build && npm run lint`.

## Template

```typescript
import type {
  IDataObject, IExecuteFunctions, IHttpRequestOptions,
  INodeExecutionData, INodeType, INodeTypeDescription,
} from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

export class WeatherTool implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Weather Tool', name: 'weatherTool', icon: 'file:weatherTool.svg',
    group: ['transform'], version: 1,
    subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
    description: 'Get current weather (programmatic)', defaults: { name: 'Weather Tool' },
    usableAsTool: true, inputs: ['main'], outputs: ['main'],
    credentials: [{ name: 'weatherApi', required: true }],
    properties: [
      { displayName: 'Resource', name: 'resource', type: 'options', noDataExpression: true,
        options: [{ name: 'Current Weather', value: 'currentWeather' }], default: 'currentWeather' },
      { displayName: 'Operation', name: 'operation', type: 'options', noDataExpression: true,
        displayOptions: { show: { resource: ['currentWeather'] } },
        options: [{ name: 'Get', value: 'get', action: 'Get current weather',
          description: 'Get the current weather for a city' }], default: 'get' },
      { displayName: 'City', name: 'city', type: 'string', required: true, default: '',
        displayOptions: { show: { resource: ['currentWeather'], operation: ['get'] } } },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];
    const resource = this.getNodeParameter('resource', 0) as string;
    const operation = this.getNodeParameter('operation', 0) as string;

    for (let i = 0; i < items.length; i++) {
      try {
        if (resource !== 'currentWeather' || operation !== 'get') {
          throw new NodeOperationError(this.getNode(),
            `Unsupported ${resource}/${operation}`, { itemIndex: i });
        }
        const city = this.getNodeParameter('city', i) as string;
        const options: IHttpRequestOptions = {
          method: 'GET', baseURL: 'https://api.openweathermap.org',
          url: '/data/2.5/weather', qs: { q: city }, json: true,
        };
        const res = await this.helpers.httpRequestWithAuthentication.call(this, 'weatherApi', options) as IDataObject;
        returnData.push(...this.helpers.constructExecutionMetaData(
          this.helpers.returnJsonArray(res), { itemData: { item: i } }));
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push(...this.helpers.constructExecutionMetaData(
            this.helpers.returnJsonArray({ error: (error as Error).message }), { itemData: { item: i } }));
          continue;
        }
        throw error;
      }
    }
    return [returnData];
  }
}
```

## Rules
- Loop over **every** item; read per-item params at index `i` (not 0).
- Always preserve item linking with `constructExecutionMetaData(..., { itemData: { item: i } })`.
- Always honour `continueOnFail()`.
- Return a 2-D array (`[returnData]`); one inner array per output.
- Prefer the declarative style (`n8n-declarative-node`) unless you truly need `execute()`.
