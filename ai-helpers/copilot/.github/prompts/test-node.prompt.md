---
mode: 'agent'
description: 'Test an n8n node locally (lint + run + manual checklist)'
---

# Test this n8n node

n8n has **no unit-test command** — test = lint + run locally + manual checks. Follow
`.github/copilot-instructions.md` (Testing & local run).

1. **Lint:** run `n8n-node lint` (or `npm run lint`) and fix everything (`--fix` to
   autofix).
2. **Build & run locally:** `n8n-node dev` (n8n on http://localhost:5678 with hot
   reload), or `npm run build` + `npm link` into `~/.n8n/custom` + `n8n start`.
3. **Walk the manual checklist** and tell me which pass/fail:
   - node appears in search with its icon
   - credential `test` succeeds on Save
   - happy path returns the expected JSON
   - multiple input items are each processed
   - "Continue On Fail" + bad input → `{ error }` item, not a crash
   - a parameter set to `={{$json.x}}` resolves per item
4. **Pre-publish scan:** `npx @n8n/scan-community-package "$(node -p "require('./package.json').name")"`.

Report results and any fixes. (Optional: suggest a dev-only Jest test for pure helper
functions — no runtime deps.)
