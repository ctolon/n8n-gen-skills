---
name: n8n-declarative-node
description: Build a declarative-style n8n node (routing-based, no execute method) for a REST API. Use when adding a new node or operation to an n8n-nodes-* package that maps cleanly to HTTP requests. Covers INodeTypeDescription, requestDefaults, resource/operation, routing.request, displayOptions, and collections.
---

# Build a declarative-style n8n node

Use the declarative style for REST APIs: describe each request as data in a `routing`
object; n8n sends it. No `execute()`. Full field/value reference:
`.claude/skills/n8n-node-reference/references/n8n-node-reference.md`.

## Steps

1. **Create the file** `nodes/<Node>/<Node>.node.ts`, a class implementing `INodeType`.
2. **Basic details** in `description`: `displayName`, `name` (camelCase), `icon:
   'file:<icon>.svg'`, `group: ['transform']`, `version: 1`, `subtitle`,
   `defaults`, `inputs: ['main']`, `outputs: ['main']`, `credentials: [{ name, required:
   true }]`, and `requestDefaults: { baseURL, headers: { Accept: 'application/json' } }`.
   Add `usableAsTool: true` if it should be callable by AI Agents.
3. **Resource selector** — `type: 'options'`, `noDataExpression: true`.
4. **Operation** — `type: 'options'`, `noDataExpression: true`, gated by
   `displayOptions.show.resource`. Put the request in the option's `routing.request`
   (`method`, `url` relative to `baseURL`).
5. **Required fields** — add field-level `routing.request.qs`/`body` with `={{$value}}`.
6. **Optional fields** — group in a `type: 'collection'` ("Additional Fields"); each
   option may carry its own `routing`.
7. **Register** the compiled path in `package.json` `n8n.nodes` (`dist/...js`).
8. **Verify** — `npm run build && npm run lint` (then `npm run lintfix`).

## Template

```typescript
import type { INodeType, INodeTypeDescription } from 'n8n-workflow';

export class WeatherApi implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Weather API',
    name: 'weatherApi',
    icon: 'file:weatherApi.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
    description: 'Get current weather from OpenWeatherMap',
    defaults: { name: 'Weather API' },
    usableAsTool: true,
    inputs: ['main'],
    outputs: ['main'],
    credentials: [{ name: 'weatherApi', required: true }],
    requestDefaults: {
      baseURL: 'https://api.openweathermap.org',
      headers: { Accept: 'application/json' },
    },
    properties: [
      { displayName: 'Resource', name: 'resource', type: 'options', noDataExpression: true,
        options: [{ name: 'Current Weather', value: 'currentWeather' }],
        default: 'currentWeather' },
      { displayName: 'Operation', name: 'operation', type: 'options', noDataExpression: true,
        displayOptions: { show: { resource: ['currentWeather'] } },
        options: [{ name: 'Get', value: 'get', action: 'Get current weather',
          description: 'Get the current weather for a city',
          routing: { request: { method: 'GET', url: '/data/2.5/weather' } } }],
        default: 'get' },
      { displayName: 'City', name: 'city', type: 'string', required: true, default: '',
        placeholder: 'Istanbul', displayOptions: { show: { resource: ['currentWeather'], operation: ['get'] } },
        routing: { request: { qs: { q: '={{$value}}' } } } },
      { displayName: 'Additional Fields', name: 'additionalFields', type: 'collection',
        placeholder: 'Add Field', default: {},
        displayOptions: { show: { resource: ['currentWeather'], operation: ['get'] } },
        options: [
          { displayName: 'Units', name: 'units', type: 'options',
            options: [{ name: 'Metric', value: 'metric' }, { name: 'Imperial', value: 'imperial' }],
            default: 'metric', routing: { request: { qs: { units: '={{$value}}' } } } },
        ] },
    ],
  };
}
```

## Rules
- Operations/options alphabetical by `name`; `action`/labels sentence case.
- Every property needs a `default`. `resource`/`operation` get `noDataExpression: true`.
- Don't add an `execute()` — that's the programmatic style (`n8n-programmatic-node`).
- Build + lint must pass before finishing.
