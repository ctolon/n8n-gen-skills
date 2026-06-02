---
mode: 'agent'
description: 'Verify and publish an n8n community node (scan + GitHub Action release)'
---

# Verify & publish this n8n node

Get this package ready for npm and n8n verification.

Follow `.github/copilot-instructions.md` (Verification hard requirements).

1. **Check package.json**: `name` starts `n8n-nodes-`; `keywords` include
   `n8n-community-node-package`; `n8n` key points at compiled `dist/...js`;
   `files: ["dist"]`; **MIT** license; `repository` matches the GitHub repo.
2. **Check constraints**: no external runtime dependencies; no filesystem/env access;
   English-only UI/errors; one third-party service; not a Logic/Flow node; not a
   duplicate of an existing node.
3. **Run the gates** and fix anything that fails:
   ```bash
   npm run build
   npm run lint            # or n8n-node lint
   npx @n8n/scan-community-package "$(node -p "require('./package.json').name")"
   ```
4. **Set up GitHub-Action publishing (required from 2026-05-01)**: ensure
   `.github/workflows/release.yml` exists (build + lint + scan + `npm publish
   --provenance` via OIDC). If missing, create it from the scaffolding template.
5. **Release**: `npm run release` (or `n8n-node release`) to tag and trigger the action.
6. Tell me what you fixed and the final scan result. Point me to
   https://creators.n8n.io/nodes for verification submission.
