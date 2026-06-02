# 03 — Build a Declarative-Style Node

The **declarative** style describes each API request as data (a `routing` object).
n8n builds and sends the request for you — no `execute()` method. This is the
recommended style for REST APIs.

We'll build the **Weather API** node that calls OpenWeatherMap's "current weather"
endpoint. The complete file is
[`../../example-node/nodes/WeatherApi/WeatherApi.node.ts`](../../example-node/nodes/WeatherApi/WeatherApi.node.ts).

## Step 1 — Imports and class shell

Declarative nodes only need the type imports:

```typescript
import type { INodeType, INodeTypeDescription } from 'n8n-workflow';

export class WeatherApi implements INodeType {
  description: INodeTypeDescription = {
    // ...basic details + properties go here
  };
}
```

## Step 2 — Basic node details

```typescript
description: INodeTypeDescription = {
  displayName: 'Weather API',
  name: 'weatherApi',
  icon: 'file:weatherApi.svg',
  group: ['transform'],
  version: 1,
  subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
  description: 'Get current weather data from OpenWeatherMap (declarative style)',
  defaults: { name: 'Weather API' },
  usableAsTool: true,
  inputs: ['main'],
  outputs: ['main'],
  credentials: [{ name: 'weatherApi', required: true }],
  requestDefaults: {
    baseURL: 'https://api.openweathermap.org',
    headers: { Accept: 'application/json' },
  },
  properties: [ /* Step 3+ */ ],
};
```

What's new versus the bare skeleton:

- **`subtitle`** — an expression shown under the node title in the canvas.
- **`usableAsTool: true`** — lets AI Agent nodes call this node as a tool.
- **`requestDefaults`** — the heart of declarative nodes. Every request built from
  `routing` blocks below inherits this `baseURL` and these headers. The credential
  (`weatherApi`) is applied automatically.

Field-by-field meaning of all these properties is in
[05 — Properties reference](05-node-properties-reference.md).

## Step 3 — Resource selector

A "resource" groups operations. We expose one:

```typescript
{
  displayName: 'Resource',
  name: 'resource',
  type: 'options',
  noDataExpression: true,
  options: [
    { name: 'Current Weather', value: 'currentWeather' },
  ],
  default: 'currentWeather',
},
```

`noDataExpression: true` hides the "expression" toggle — a resource is a fixed UI
choice, never a runtime expression.

## Step 4 — Operation with `routing`

The operation is where declarative magic happens. The `routing.request` object
describes the HTTP call:

```typescript
{
  displayName: 'Operation',
  name: 'operation',
  type: 'options',
  noDataExpression: true,
  displayOptions: {
    show: { resource: ['currentWeather'] },   // only show for this resource
  },
  options: [
    {
      name: 'Get',
      value: 'get',
      action: 'Get current weather for a city',
      description: 'Get the current weather for a city',
      routing: {
        request: {
          method: 'GET',
          url: '/data/2.5/weather',   // appended to requestDefaults.baseURL
        },
      },
    },
  ],
  default: 'get',
},
```

When the user runs the node with this operation, n8n sends
`GET https://api.openweathermap.org/data/2.5/weather` with the credential applied.

## Step 5 — A required parameter that feeds the request

The city is required and must go into the `q` query string. Field-level `routing`
merges into the operation's request:

```typescript
{
  displayName: 'City',
  name: 'city',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'Istanbul',
  description: 'City name, optionally with country code, e.g. "Istanbul,TR"',
  displayOptions: {
    show: { resource: ['currentWeather'], operation: ['get'] },
  },
  routing: {
    request: {
      qs: { q: '={{$value}}' },   // $value = this field's value
    },
  },
},
```

- **`={{$value}}`** is an expression that resolves to whatever the user typed.
- `routing.request.qs` adds query string parameters. n8n merges all field routings
  with the operation routing into one request.

## Step 6 — Optional parameters via a collection

Group optional fields under an "Additional Fields" collection so the UI stays clean:

```typescript
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: {
    show: { resource: ['currentWeather'], operation: ['get'] },
  },
  options: [
    {
      displayName: 'Units',
      name: 'units',
      type: 'options',
      options: [
        { name: 'Metric (°C)', value: 'metric' },
        { name: 'Imperial (°F)', value: 'imperial' },
        { name: 'Standard (K)', value: 'standard' },
      ],
      default: 'metric',
      routing: { request: { qs: { units: '={{$value}}' } } },
    },
    {
      displayName: 'Language',
      name: 'lang',
      type: 'string',
      default: 'en',
      description: 'Two-letter language code, e.g. "tr"',
      routing: { request: { qs: { lang: '={{$value}}' } } },
    },
  ],
},
```

Each option inside the collection can carry its own `routing`. If the user doesn't
add the field, no query parameter is sent.

## Routing capabilities cheat sheet

`routing.request` accepts everything you'd expect from an HTTP request, all
expression-aware:

| Field | Purpose | Example |
|-------|---------|---------|
| `method` | HTTP method | `'POST'` |
| `url` | Path (appended to `baseURL`) | `'=/users/{{$value}}'` |
| `qs` | Query string params | `{ q: '={{$value}}' }` |
| `body` | Request body | `{ name: '={{$value}}' }` |
| `headers` | Per-request headers | `{ 'X-Trace': '={{$json.id}}' }` |

You can also post-process responses with `routing.output` (e.g.
`postReceive` to extract a nested array) and paginate with `routing.operations.pagination`.
See the n8n declarative reference for advanced routing.

## Step 7 — Build & test

```bash
npm run build
npm run lint
npm run dev      # or use the ~/.n8n/custom method (see chapter 08)
```

Then in n8n: add a **Weather API** credential with your OpenWeatherMap key, drop the
**Weather API** node, set City = `Istanbul,TR`, execute, and inspect the JSON output.

Next: the same node built the **programmatic** way →
[04 — Programmatic node](04-programmatic-style-node.md).
