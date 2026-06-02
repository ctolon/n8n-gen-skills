---
name: n8n-verify-publish
description: Verify and publish an n8n community node package — run the build, lint, and @n8n/scan-community-package gates, ensure GitHub-Action publishing with provenance, and submit for n8n verification. Use when releasing an n8n-nodes-* package or preparing it for the n8n verified registry.
---

# Verify & publish an n8n community node

Follow `AGENTS.md` (Verification hard requirements).

1. **package.json**: `name` starts `n8n-nodes-`; `keywords` include
   `n8n-community-node-package`; `n8n` key → compiled `dist/...js`; `files: ["dist"]`;
   **MIT** license; `repository` matches the GitHub repo.
2. **Constraints**: no external runtime dependencies; no filesystem/env access;
   English-only UI/errors; one third-party service; not a Logic/Flow node; not a
   duplicate of an existing node.
3. **Gates** (fix failures):
   ```bash
   npm run build                 # or n8n-node build
   npm run lint                  # or n8n-node lint
   npx @n8n/scan-community-package "$(node -p "require('./package.json').name")"
   ```
4. **GitHub-Action publishing (required from 2026-05-01)**: ensure
   `.github/workflows/release.yml` exists (build + lint + scan + `npm publish
   --provenance` via OIDC trusted publishing); create it from the scaffolding template
   if missing.
5. **Release**: `npm run release` (or `n8n-node release`) to tag and trigger the action.
6. Report fixes and the final scan result; link https://creators.n8n.io/nodes for
   verification submission.
