---
mode: 'agent'
description: 'Add a new operation to an existing n8n node'
---

# Add an operation to an existing n8n node

Add a new operation to the n8n node I name (ask which node and which API endpoint if I
didn't say). Match the existing node's style (declarative vs programmatic) — don't
introduce the other style.

Follow `.github/copilot-instructions.md` and `.github/instructions/n8n-nodes.instructions.md`.

Steps:
1. Read the target `nodes/<Node>/<Node>.node.ts` and identify its style and the
   relevant `resource`.
2. Confirm the endpoint: method, path, params, response, errors. Don't guess.
3. Add the new option to the `operation` `options` array — **in alphabetical order by
   `name`**, with `action` (sentence case) and `description`.
4. **Declarative:** add `routing.request` to the operation option, plus any new fields
   with field-level `routing` and `displayOptions.show: { resource, operation }`.
   **Programmatic:** add an `else if (operation === '<value>')` branch in `execute()`,
   read params at index `i`, build and send the request, preserve item linking.
5. Add new field definitions with correct `displayOptions`; every property has a
   `default`; required visible, optional in a `collection`.
6. Run `npm run build` and `npm run lint` (and `npm run lintfix`); fix all errors.
7. Update `README.md` operation list.

Output the edited files and the build+lint result.
