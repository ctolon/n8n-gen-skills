# scaffolding — tool-agnostic project files

Drop-in files for any `n8n-nodes-*` repo, independent of which AI assistant you use.
They encode the **verified** verification requirements (build + lint + community scan,
and GitHub-Action publishing with provenance, which n8n requires for all community
nodes from **2026-05-01**).

## Files

| File | Copy to | Purpose |
|------|---------|---------|
| `github-workflows-release.yml` | `.github/workflows/release.yml` | Build + lint + `@n8n/scan-community-package` + `npm publish --provenance` via OIDC trusted publishing, triggered on `v*` tags. |
| `scripts/verify-node.sh` | `scripts/verify-node.sh` | Local gate: runs build, lint, and the community scan in one command. |

## Use

```bash
# from your node repo root
mkdir -p .github/workflows scripts
cp /path/to/ai-helpers/scaffolding/github-workflows-release.yml .github/workflows/release.yml
cp /path/to/ai-helpers/scaffolding/scripts/verify-node.sh        scripts/verify-node.sh
chmod +x scripts/verify-node.sh

bash scripts/verify-node.sh          # local check
npm run release                       # or `n8n-node release` — tags & triggers the workflow
```

## npm trusted publishing (one-time)
On npmjs.com, add your repo + the `release.yml` workflow as a **Trusted Publisher** for
the package. Then `id-token: write` lets the Action publish with provenance and no
stored `NPM_TOKEN`. (A token-based fallback is noted in the workflow comments.)

## Notes
- The workflow assumes `npm run build` and `npm run lint` exist (classic toolchain) or
  that the scripts call `n8n-node build`/`n8n-node lint` (modern `@n8n/node-cli`). Either
  works.
- The scan command is `npx @n8n/scan-community-package <your-package-name>`.
