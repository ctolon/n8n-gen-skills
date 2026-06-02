---
name: n8n-test-node
description: Test an n8n node — lint it (node-linter), run it locally in a real n8n instance, and walk the manual verification checklist. Use when the user wants to test, run, debug, or verify a node behaves correctly before publishing. n8n has no unit-test command; testing = lint + run locally + manual checks.
---

# Test an n8n node

n8n provides **no `n8n-node test` command**. "Testing" a community node means: lint it,
run it in a real n8n, and verify behaviour manually. Reference: `n8n-node-reference`
skill §22.

## 1. Lint (node-linter)
```bash
n8n-node lint        # or: npm run lint   (must be clean; n8n-node lint --fix to autofix)
```

## 2. Run locally
- **Easiest:** `n8n-node dev` — builds in watch mode and launches n8n at
  http://localhost:5678 with hot reload.
- **Manual link:** `npm run build` → `npm link` → in `~/.n8n/custom` (run `npm init -y`
  once): `npm link n8n-nodes-<x>` → `n8n start`. Rebuild + restart after changes.
- **Docker:** build an image with the compiled package under `~/.n8n/custom`.

## 3. Manual verification checklist
- [ ] Node appears in the node search with its icon.
- [ ] Create the credential and click Save — the `test` request succeeds.
- [ ] Happy path: valid input → expected output JSON.
- [ ] Multiple input items (2–3 from a prior node) are each processed.
- [ ] Enable "Continue On Fail" + bad input → an `{ error }` item, not a crash.
- [ ] A parameter set to an expression (`={{$json.x}}`) resolves per item.

## 4. Pre-publish scan
```bash
npx @n8n/scan-community-package n8n-nodes-<x>
```

## Optional unit tests
You may add your own Jest setup to test **pure helper functions** (e.g. response
mappers) — keep it dev-only and add **no runtime dependencies**. n8n doesn't require it.
