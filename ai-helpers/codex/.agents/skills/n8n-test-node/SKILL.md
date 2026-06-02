---
name: n8n-test-node
description: Test an n8n node — lint it (node-linter), run it locally in a real n8n instance, and walk the manual verification checklist. Use when the user wants to test, run, debug, or verify a node before publishing. n8n has no unit-test command; testing = lint + run locally + manual checks.
---

# Test an n8n node

n8n provides **no `n8n-node test` command**. Testing = lint + run locally + manual
checks. Reference: `AGENTS.md` (Testing & local run).

1. **Lint:** `n8n-node lint` (or `npm run lint`) — must be clean (`--fix` to autofix).
2. **Run locally:** `n8n-node dev` (n8n on :5678, hot reload); or `npm run build` +
   `npm link` into `~/.n8n/custom` + `n8n start`; or Docker with the package under
   `~/.n8n/custom`.
3. **Manual checklist:** node appears with icon; credential `test` succeeds; happy path
   returns expected JSON; multiple input items each processed; "Continue On Fail" yields
   an `{ error }` item; expressions resolve per item.
4. **Pre-publish scan:** `npx @n8n/scan-community-package n8n-nodes-<x>`.

Optional: add your own Jest setup for pure helper functions only — dev-only, no runtime
dependencies. Not required by n8n.
