---
name: n8n-publish-node
description: Prepare and publish an n8n community node package to npm, and optionally submit it for n8n verification. Use when releasing an n8n-nodes-* package or setting up its publish/release flow. Covers package.json requirements, lint/build gates, npm publish, npm run release (GitHub Actions OIDC), installation, and verification.
---

# Publish an n8n community node

Reference: `.claude/skills/n8n-node-reference/references/n8n-node-reference.md` §1, §10, §13 and
`.claude/rules/n8n-best-practices.md` (verification hard requirements).

## Pre-flight checklist (package.json + quality)
- `name` starts with `n8n-nodes-`; `keywords` includes `n8n-community-node-package`.
- `n8n` key lists compiled `dist/...js` node and credential files; `files: ["dist"]`.
- **MIT** `license`; `repository` URL matches the public GitHub repo; consistent author.
- `README.md` (English) documents credentials, operations, parameters.
- **No external runtime dependencies; no fs/env access.** English-only UI/errors.
- Build + lint clean, and the scan passes:
  ```bash
  npx @n8n/scan-community-package n8n-nodes-<x>
  ```
  (Or run `bash scripts/verify-node.sh` from `ai-helpers/scaffolding`.)

## Publish — REQUIRED path (GitHub Action + provenance)
From **2026-05-01** all community nodes must be published via a GitHub Action with npm
provenance. Use the workflow in `ai-helpers/scaffolding/github-workflows-release.yml`
(copy to `.github/workflows/release.yml`). It builds, lints, scans, and runs
`npm publish --provenance` via OIDC trusted publishing. Trigger it with a tag:
```bash
npm run release          # or: n8n-node release — bumps version, tags, pushes
```
One-time: add the repo/workflow as an npm **Trusted Publisher** on npmjs.com.

Semver: patch = fixes; minor = backward-compatible features; major = breaking.

## Install (end users)
- GUI: Settings ▸ Community Nodes ▸ Install ▸ `n8n-nodes-<x>` (Cloud: verified only).
- Manual: `cd ~/.n8n/nodes && npm install n8n-nodes-<x>` then restart n8n.

## Verification submission
Submit at https://creators.n8n.io/nodes. Requirements: exactly one third-party service
per package, no Logic/Flow nodes, no duplicate of an existing node, clean
`scan-community-package`, no external deps, no fs/env access, good error handling,
credential `test`, icons, README. Common blockers are lint/scan failures, bundled deps,
and non-English text.
