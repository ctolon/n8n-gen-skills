# 02 — Project Structure (file by file)

This chapter explains every file in a community-node package. Real, working
versions of all of them live in [`../../example-node`](../../example-node).

## `package.json` — the manifest

Two parts matter most: standard npm metadata, and the **`n8n` key** that tells
n8n which compiled files to load.

```json
{
  "name": "n8n-nodes-weather",
  "version": "0.1.0",
  "description": "Get current weather from OpenWeatherMap.",
  "keywords": ["n8n-community-node-package", "n8n", "weather"],
  "license": "MIT",
  "author": { "name": "Your Name", "email": "you@example.com" },
  "repository": { "type": "git", "url": "git+https://github.com/your-org/n8n-nodes-weather.git" },
  "main": "index.js",
  "scripts": {
    "build": "rimraf dist && tsc && gulp build:icons",
    "dev": "tsc --watch",
    "lint": "eslint nodes credentials package.json",
    "lintfix": "eslint nodes credentials package.json --fix",
    "prepublishOnly": "npm run build && npm run lint"
  },
  "files": ["dist"],
  "n8n": {
    "n8nNodesApiVersion": 1,
    "credentials": ["dist/credentials/WeatherApi.credentials.js"],
    "nodes": [
      "dist/nodes/WeatherApi/WeatherApi.node.js",
      "dist/nodes/WeatherTool/WeatherTool.node.js"
    ]
  },
  "peerDependencies": { "n8n-workflow": "*" }
}
```

Key points:

- **`name`** must start with `n8n-nodes-`.
- **`keywords`** must include `n8n-community-node-package` for your package to be
  discoverable as a community node and eligible for verification.
- **`n8n.nodes` / `n8n.credentials`** point at the **compiled `.js`** files in
  `dist/`, *not* the `.ts` source.
- **`files: ["dist"]`** ensures only the build output is published to npm.
- **`peerDependencies.n8n-workflow`** — your node implements interfaces from this
  package; the host n8n provides it at runtime, so keep it as a peer/dev dependency
  rather than a hard dependency.

## `tsconfig.json` — TypeScript compiler config

Compiles `.ts` in `nodes/` and `credentials/` to CommonJS in `dist/`. Important
options: `strict: true`, `target: es2019`, `outDir: ./dist/`, and including
`nodes/**/*.json` so codex files are emitted. See the working copy in
[`../../example-node/tsconfig.json`](../../example-node/tsconfig.json).

## `gulpfile.js` — icon copying (classic toolchain)

`tsc` only compiles TypeScript; it ignores `.svg`/`.png`. The `build:icons` gulp
task copies icons into `dist/` so n8n can find them:

```js
const { task, src, dest } = require('gulp');
const path = require('path');

task('build:icons', () => {
  src(path.resolve('nodes', '**', '*.{png,svg}'), { encoding: false })
    .pipe(dest(path.resolve('dist', 'nodes')));
  return src(path.resolve('credentials', '**', '*.{png,svg}'), { encoding: false })
    .pipe(dest(path.resolve('dist', 'credentials')));
});
```

> If you use the `@n8n/node-cli` toolchain (`n8n-node build`), icon copying is
> handled for you and you don't need a gulpfile.

## The node base files

Each node lives in its own folder under `nodes/` and has up to three files:

```
nodes/WeatherApi/
├── WeatherApi.node.ts     # the implementation (required)
├── WeatherApi.node.json   # "codex" metadata (recommended)
└── weatherApi.svg         # icon (recommended)
```

### `*.node.ts` — the implementation

A class implementing `INodeType`, exposing a `description: INodeTypeDescription`
object, and (for programmatic nodes) an `async execute()` method. Minimal shape:

```typescript
import type { INodeType, INodeTypeDescription } from 'n8n-workflow';

export class WeatherApi implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Weather API',
    name: 'weatherApi',
    icon: 'file:weatherApi.svg',
    group: ['transform'],
    version: 1,
    description: 'Get current weather data',
    defaults: { name: 'Weather API' },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [{ name: 'weatherApi', required: true }],
    properties: [ /* ... */ ],
  };
}
```

> **`inputs`/`outputs` — two valid forms.** You'll see both `['main']` (string
> literal) and `[NodeConnectionType.Main]` (enum, imported from `n8n-workflow`) in
> the wild. They compile to the same thing, but the community-node ESLint plugin
> (`eslint-plugin-n8n-nodes-base`) **prefers the string literal `['main']`** for
> regular nodes, so that's what the example package uses.

The `description` fields are documented in full in
[05 — Properties reference](05-node-properties-reference.md). The two styles are
built step by step in [03](03-declarative-style-node.md) and [04](04-programmatic-style-node.md).

### `*.node.json` — codex metadata

Categorisation and documentation links shown in the n8n UI / node catalog:

```json
{
  "node": "n8n-nodes-base.weatherApi",
  "nodeVersion": "1.0",
  "codexVersion": "1.0",
  "categories": ["Miscellaneous"],
  "resources": {
    "credentialDocumentation": [{ "url": "https://openweathermap.org/appid" }],
    "primaryDocumentation": [{ "url": "https://openweathermap.org/current" }]
  }
}
```

### The icon

- **SVG strongly preferred** (scales crisply); PNG (60×60) is the fallback.
- Reference it from the node with `icon: 'file:weatherApi.svg'` (the `file:`
  prefix tells n8n it's a bundled file).
- The filename in `description.icon` must match the file shipped in the node folder.

## The credential files

```
credentials/
└── WeatherApi.credentials.ts
```

A class implementing `ICredentialType`. Full treatment in
[06 — Credentials & auth](06-credentials-and-auth.md). Skeleton:

```typescript
import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class WeatherApi implements ICredentialType {
  name = 'weatherApi';            // referenced by nodes
  displayName = 'Weather API';
  properties: INodeProperties[] = [
    { displayName: 'API Key', name: 'apiKey', type: 'string',
      typeOptions: { password: true }, default: '' },
  ];
}
```

## `index.js`

n8n loads everything via the `n8n` key in `package.json`, so `index.js` only needs
to exist (it's the npm `main`). Keep it empty: `module.exports = {};`.

## Build output (`dist/`)

After `npm run build` you get a mirror of your source as compiled JS plus icons:

```
dist/
├── credentials/WeatherApi.credentials.js
└── nodes/
    ├── WeatherApi/WeatherApi.node.js + .node.json + weatherApi.svg
    └── WeatherTool/WeatherTool.node.js + ...
```

These are exactly the paths listed in `package.json`'s `n8n` key. Next:
[03 — Build a declarative node](03-declarative-style-node.md).
