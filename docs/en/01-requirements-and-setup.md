# 01 — Requirements & Setup

## Knowledge prerequisites

- **JavaScript / TypeScript** — nodes are written in TypeScript. You don't need to
  be an expert, but you should be comfortable with types, `import`, and `async/await`.
- **REST APIs** — methods (GET/POST/PUT/DELETE), query strings, headers, JSON bodies.
- **Git** — to clone the starter and publish your package.
- **n8n expressions** — the `={{ ... }}` syntax (a short read; covered as we go).

## Software requirements

| Tool | Version | Notes |
|------|---------|-------|
| **Node.js** | **20.15+**, **22 LTS recommended** | Install via [nvm](https://github.com/nvm-sh/nvm) so you can switch versions. |
| **npm** | ships with Node.js | `pnpm`/`yarn` also work; examples use npm. |
| **Git** | any recent | |
| **n8n** | latest | Only needed for local testing; `npm run dev` can launch it for you. |

Check your versions:

```bash
node --version   # v22.x.x
npm --version
git --version
```

### Installing Node.js with nvm (Linux/macOS/WSL)

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
# restart your shell, then:
nvm install 22
nvm use 22
```

## Two ways to scaffold a project

### Option A — official starter template (recommended)

The [`n8n-nodes-starter`](https://github.com/n8n-io/n8n-nodes-starter) repo gives you
TypeScript config, linting, build scripts, icons handling, and example nodes.

1. On GitHub, click **Use this template ▸ Create a new repository** (or just clone it).
2. Clone your new repo and install:

   ```bash
   git clone https://github.com/<your-org>/<your-repo>.git
   cd <your-repo>
   npm install
   ```

3. The starter ships example nodes (e.g. `nodes/Example`, `nodes/GithubIssues`).
   Study them, then delete the ones you don't need.
4. Edit `package.json`: set `name` (**must start with `n8n-nodes-`**), `description`,
   `author`, `repository`, and register your node/credential paths under the `n8n` key.

> The modern starter uses the **`@n8n/node-cli`** dev dependency, which gives you
> `npm run dev` (builds in watch mode **and** launches n8n at
> http://localhost:5678 with hot reload). See [08 — Testing locally](08-testing-locally.md).

### Option B — the example in this repo

[`../../example-node`](../../example-node) is a ready-made, minimal package using the
classic `tsc + gulp` toolchain (transparent and easy to follow). Use it as a reference
or starting point:

```bash
cd example-node
npm install
npm run build
```

## Naming conventions (important — the linter enforces these)

| Thing | Convention | Example |
|-------|------------|---------|
| npm package name | starts with `n8n-nodes-` | `n8n-nodes-weather` |
| Package keyword (for community nodes) | include `n8n-community-node-package` | in `package.json` `keywords` |
| Node class / file | PascalCase, file ends `.node.ts` | `WeatherApi.node.ts` |
| Node `name` (internal) | camelCase | `weatherApi` |
| Node `displayName` | Title Case, human friendly | `Weather API` |
| Credential class / file | PascalCase, ends `.credentials.ts` | `WeatherApi.credentials.ts` |
| Icon | SVG preferred, lowerCamel filename | `weatherApi.svg` |

## Project folder skeleton

```
n8n-nodes-weather/
├── package.json          # metadata + the all-important `n8n` key
├── tsconfig.json
├── gulpfile.js           # copies icons to dist/ (classic toolchain)
├── .eslintrc.js
├── index.js
├── credentials/
│   └── WeatherApi.credentials.ts
└── nodes/
    └── WeatherApi/
        ├── WeatherApi.node.ts
        ├── WeatherApi.node.json   # "codex" metadata
        └── weatherApi.svg
```

The next chapter, [02 — Project structure](02-project-structure.md), explains every
one of these files in detail.
