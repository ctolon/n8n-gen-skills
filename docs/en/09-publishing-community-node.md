# 09 — Publishing a Community Node

Once your node works locally, publish the package to **npm** so anyone can install it
as a community node, and optionally submit it for **verification** so it appears in
n8n's in-app node search.

## Pre-flight requirements

Your `package.json` must satisfy the community-node rules:

- **`name`** starts with `n8n-nodes-` (e.g. `n8n-nodes-weather`).
- **`keywords`** includes `n8n-community-node-package`.
- **`n8n`** key lists the compiled `dist/...js` node and credential files.
- **`files`** includes `"dist"` so only build output is published.
- A real **`license`** (MIT is typical), **`author`**, and **`repository`**.
- A helpful **`README.md`** documenting credentials, operations, and parameters.
- **`npm run lint` passes** with the community ruleset (no errors).

A good gate is a `prepublishOnly` script:

```json
"scripts": {
  "prepublishOnly": "npm run build && npm run lint"
}
```

## Publishing to npm — manual

```bash
# 1. Log in to npm (one time)
npm login

# 2. Make sure it builds and lints
npm run build
npm run lint

# 3. Bump the version (semver)
npm version patch      # or minor / major

# 4. Publish (runs prepublishOnly first)
npm publish --access public
```

After a minute the package is installable and discoverable at
`https://www.npmjs.com/package/n8n-nodes-weather`.

## Publishing — automated (starter `npm run release`)

The official starter wires up a release flow. `npm run release` typically:

1. Bumps the version and updates the changelog.
2. Commits, tags, and pushes.
3. A **GitHub Actions** workflow then publishes to npm.

**One-time setup:** configure your GitHub Actions workflow as a **trusted publisher**
on npmjs.com (OIDC). This lets CI publish without storing an npm token as a secret.

```bash
npm run release
```

Semantic versioning, briefly:

- **patch** (`0.1.0 → 0.1.1`) — bug fixes, no behaviour change.
- **minor** (`0.1.0 → 0.2.0`) — new backward-compatible features.
- **major** (`0.1.0 → 1.0.0`) — breaking changes.

## Installing your published node into n8n

End users have two paths:

**A. In-app (GUI):** Settings ▸ **Community Nodes** ▸ *Install* ▸ enter
`n8n-nodes-weather`. (The instance owner must enable community nodes; on n8n Cloud
only *verified* nodes can be installed.)

**B. Manual / self-hosted:**

```bash
cd ~/.n8n/nodes        # create it if missing
npm install n8n-nodes-weather
# restart n8n
```

## Getting your node verified

Verified nodes are reviewed by n8n and can be installed on n8n Cloud and surfaced in
the in-app search. To submit:

1. Make sure the package meets the [submission guidelines](https://docs.n8n.io/integrations/creating-nodes/deploy/submit-community-nodes/)
   (linting clean, good docs, no runtime dependencies beyond what's necessary,
   sensible error handling).
2. Submit through the **n8n Creator portal**: https://creators.n8n.io/nodes
3. Address review feedback and re-publish as needed.

Common verification blockers:

- Lint errors from `eslint-plugin-n8n-nodes-base`.
- Bundled heavy/unnecessary runtime dependencies.
- Missing credential `test`, missing icons, or weak README.
- Poor error handling (not using `NodeApiError`/`NodeOperationError`, ignoring
  `continueOnFail`).

## Maintenance

- Tag releases and keep a changelog.
- Track n8n breaking changes; bump your node `version` and use versioned descriptions
  when you change behaviour (see [10 — Best practices](10-best-practices-and-troubleshooting.md)).
- Respond to issues on your repository.

Next: best practices & troubleshooting →
[10 — Best practices](10-best-practices-and-troubleshooting.md).
