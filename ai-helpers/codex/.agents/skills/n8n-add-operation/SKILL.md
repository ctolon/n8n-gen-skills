---
name: n8n-add-operation
description: Add a new operation to an existing n8n node in an n8n-nodes-* package, matching the node's existing declarative or programmatic style. Use when the user wants to support another API action/endpoint on a node already in the repo.
---

# Add an operation to an existing n8n node

Follow `AGENTS.md`. Match the node's existing style — don't introduce the other one.

1. Read the target `nodes/<Node>/<Node>.node.ts`; identify its style and the relevant
   `resource`.
2. Confirm the endpoint: method, path, params, response, errors. Don't guess.
3. Add the new option to the `operation` `options` array, **alphabetical by `name`**,
   with `action` (sentence case) and `description`.
4. **Declarative**: add `routing.request` to the option; add new fields with field-level
   `routing` and `displayOptions.show: { resource, operation }`.
   **Programmatic**: add an `else if (operation === '<value>')` branch in `execute()`;
   read params at `i`; build/send the request; preserve item linking; honour
   `continueOnFail()`.
5. Add field definitions with correct `displayOptions`; every property has a `default`;
   required visible, optional in a `collection`. Reuse internal field `name`/`value`
   across operations so user data survives operation switches.
6. Run build + lint (`npm run lint` or `n8n-node lint`); fix all errors.
7. Update `README.md` operation list. Report edited files and the result.
