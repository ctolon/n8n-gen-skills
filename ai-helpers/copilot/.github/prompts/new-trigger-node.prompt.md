---
mode: 'agent'
description: 'Scaffold a new n8n trigger node (polling or webhook)'
---

# New n8n trigger node

Create a trigger node that starts a workflow for the service I describe. Ask whether it
should be a **polling** trigger (check the API on a schedule) or a **webhook** trigger
(the service POSTs to us), and ask for the endpoint/auth if I didn't give them.

Follow `.github/copilot-instructions.md` and `.github/instructions/n8n-nodes.instructions.md`.

Common: `group: ['trigger']`, `inputs: []`, `outputs: ['main']`, `credentials`.

**Polling:**
1. Set `polling: true`. Implement `async poll(this: IPollFunctions):
   Promise<INodeExecutionData[][] | null>`.
2. Store a cursor in `this.getWorkflowStaticData('node')`; fetch new items with
   `httpRequestWithAuthentication`; return `null` when nothing is new, else
   `[this.helpers.returnJsonArray(items)]`.

**Webhook:**
1. Declare `webhooks: [{ name: 'default', httpMethod: 'POST', responseMode:
   'onReceived', path: 'webhook' }]`.
2. Implement `webhookMethods.default.{checkExists, create, delete}` to register/
   unregister with the API (use `getNodeWebhookUrl('default')`, store the id in static
   data).
3. Implement `async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData>`
   returning `{ workflowData: [this.helpers.returnJsonArray(this.getBodyData())] }`.

Then create `.node.json` + placeholder `.svg`, the credential if needed, register in
`package.json` `n8n.nodes`, and run `npm run build` + `npm run lint`. Report the result.
