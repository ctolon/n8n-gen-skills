# 05 — Node Properties Reference

Everything the user sees and fills in on a node comes from the `properties` array:
an array of **`INodeProperties`** objects. This chapter documents every field and
every property `type`.

## The `INodeProperties` object

```typescript
{
  displayName: 'City',          // label shown in the UI (Title Case)
  name: 'city',                 // internal key (camelCase); read with getNodeParameter('city')
  type: 'string',               // controls the input widget (see table below)
  default: '',                  // REQUIRED — initial value
  required: false,              // marks the field mandatory in the UI
  description: 'City name',     // tooltip / help text
  placeholder: 'Istanbul',      // greyed-out example in the input
  hint: 'Include country code', // small hint under the field
  noDataExpression: false,      // true = hide the expression toggle
  displayOptions: { /* ... */ },// conditional visibility
  typeOptions: { /* ... */ },   // type-specific extras
  routing: { /* ... */ },       // declarative-only: maps the value into the request
}
```

`displayName`, `name`, `type`, and `default` are effectively mandatory. The rest are
optional.

## Property `type` values

| `type` | Widget | Notes |
|--------|--------|-------|
| `string` | Text input | Use `typeOptions.password: true` to mask; `typeOptions.rows: N` for multiline. |
| `number` | Number input | `typeOptions: { minValue, maxValue, numberPrecision }`. |
| `boolean` | Toggle | Value is `true`/`false`. |
| `options` | Single-select dropdown | Provide `options: [{ name, value, description? }]`. |
| `multiOptions` | Multi-select | Returns an **array** of values. |
| `collection` | "Add Field" group of optional fields | Returns an object of the chosen sub-fields. |
| `fixedCollection` | Group of fixed/repeatable sub-fields | Use `typeOptions.multipleValues: true` for repeatable rows. |
| `dateTime` | Date/time picker | Value is an ISO string. |
| `json` | JSON editor | For raw JSON bodies. |
| `color` | Color picker | Hex string. |
| `resourceLocator` | "By ID / By URL / By list" selector | For picking a remote resource flexibly. |
| `notice` | Read-only info banner | Set `displayName` to the message; no value. |
| `hidden` | No widget | Carries a value the user shouldn't edit. |
| `credentialsSelect` | Credential dropdown | Rare; usually `credentials` on the node is enough. |

### `string`

```typescript
{ displayName: 'Name', name: 'name', type: 'string', default: '' }
// password:
{ displayName: 'Token', name: 'token', type: 'string',
  typeOptions: { password: true }, default: '' }
// multiline:
{ displayName: 'Body', name: 'body', type: 'string',
  typeOptions: { rows: 4 }, default: '' }
```

### `number`

```typescript
{ displayName: 'Limit', name: 'limit', type: 'number',
  typeOptions: { minValue: 1, maxValue: 100 }, default: 50 }
```

### `options` and `multiOptions`

```typescript
{ displayName: 'Units', name: 'units', type: 'options',
  options: [
    { name: 'Metric', value: 'metric', description: 'Celsius' },
    { name: 'Imperial', value: 'imperial', description: 'Fahrenheit' },
  ],
  default: 'metric' }

{ displayName: 'Fields', name: 'fields', type: 'multiOptions',
  options: [
    { name: 'Temperature', value: 'temp' },
    { name: 'Humidity', value: 'humidity' },
  ],
  default: [] }   // multiOptions default is an array
```

### Dynamic options with `loadOptionsMethod`

When the dropdown content comes from an API, load it at runtime:

```typescript
{ displayName: 'Channel', name: 'channel', type: 'options',
  typeOptions: { loadOptionsMethod: 'getChannels' },
  default: '' }
```

```typescript
import type { ILoadOptionsFunctions, INodePropertyOptions } from 'n8n-workflow';

methods = {
  loadOptions: {
    async getChannels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
      const res = await this.helpers.httpRequestWithAuthentication.call(
        this, 'myApi', { url: 'https://api.example.com/channels', json: true },
      );
      return (res.channels as Array<{ id: string; name: string }>).map((c) => ({
        name: c.name, value: c.id,
      }));
    },
  },
};
```

`loadOptionsDependsOn: ['otherParam']` re-fetches when another field changes.

### `collection` (optional fields group)

```typescript
{ displayName: 'Additional Fields', name: 'additionalFields',
  type: 'collection', placeholder: 'Add Field', default: {},
  options: [
    { displayName: 'Language', name: 'lang', type: 'string', default: 'en' },
  ] }
// Read it: const extra = this.getNodeParameter('additionalFields', i) as { lang?: string };
```

### `fixedCollection` (repeatable structured rows)

```typescript
{ displayName: 'Headers', name: 'headers', type: 'fixedCollection',
  typeOptions: { multipleValues: true }, default: {},
  options: [
    { displayName: 'Header', name: 'header',
      values: [
        { displayName: 'Name', name: 'name', type: 'string', default: '' },
        { displayName: 'Value', name: 'value', type: 'string', default: '' },
      ] },
  ] }
// Value shape: { header: [ { name, value }, { name, value } ] }
```

### `resourceLocator`

Lets users identify a resource by ID, URL, or a searchable list:

```typescript
{ displayName: 'File', name: 'fileId', type: 'resourceLocator',
  default: { mode: 'list', value: '' },
  modes: [
    { displayName: 'From List', name: 'list', type: 'list',
      typeOptions: { searchListMethod: 'searchFiles' } },
    { displayName: 'By ID', name: 'id', type: 'string' },
    { displayName: 'By URL', name: 'url', type: 'string',
      extractValue: { type: 'regex', regex: '/files/([0-9]+)' } },
  ] }
```

### `notice`

```typescript
{ displayName: 'This node requires an OpenWeatherMap API key.',
  name: 'notice', type: 'notice', default: '' }
```

## `displayOptions` — conditional visibility

Show or hide a field based on other fields' values:

```typescript
displayOptions: {
  show: {                       // show only when ALL conditions match
    resource: ['currentWeather'],
    operation: ['get'],
  },
  hide: {                       // hide when these match
    advanced: [false],
  },
}
```

Conditions are arrays — the field shows if the other parameter's value is **in** the
array. You can also use `displayOptions.show: { '@version': [2] }` to show a field
only for a specific node version.

## `typeOptions` — type-specific extras

| Option | Applies to | Effect |
|--------|------------|--------|
| `password: true` | string | Masks the input. |
| `rows: N` | string | Multiline textarea. |
| `multipleValues: true` | collection/fixedCollection | Allows repeated entries. |
| `minValue` / `maxValue` | number | Range validation. |
| `numberPrecision: N` | number | Decimal places. |
| `loadOptionsMethod` | options/multiOptions | Dynamic dropdown source. |
| `loadOptionsDependsOn` | options | Re-fetch when listed params change. |
| `searchListMethod` | resourceLocator list mode | Backing search method. |

## `noDataExpression`

Set `noDataExpression: true` on `resource`/`operation` selectors (and any field that
must be a fixed choice). It removes the "expression" toggle so users can't make the
value dynamic, which keeps `displayOptions` logic predictable.

## Reading parameters in `execute()`

```typescript
const city = this.getNodeParameter('city', itemIndex) as string;
const units = this.getNodeParameter('units', itemIndex, 'metric') as string; // with default
const extra = this.getNodeParameter('additionalFields', itemIndex) as IDataObject;
```

The second argument is the **item index** (for per-row expression resolution); the
optional third argument is a fallback default.

Next: authentication →
[06 — Credentials & auth](06-credentials-and-auth.md).
