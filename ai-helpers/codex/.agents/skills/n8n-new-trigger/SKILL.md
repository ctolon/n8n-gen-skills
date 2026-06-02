---
name: n8n-new-trigger
description: Scaffold an n8n trigger node (polling or webhook) that starts a workflow, in an n8n-nodes-* package. Use when the integration should react to external events or new data. Covers group ['trigger'], polling/poll(), webhooks[]/webhook(), and webhookMethods.
---

# Create an n8n trigger node

Follow `AGENTS.md` (Triggers/webhooks). Ask whether it should be **polling** or
**webhook**, plus the endpoint/auth.

Common: `group: ['trigger']`, `inputs: []`, `outputs: ['main']`, `credentials`.

**Polling:** set `polling: true`; implement `async poll(this: IPollFunctions):
Promise<INodeExecutionData[][] | null>`; keep a cursor in
`this.getWorkflowStaticData('node')`; fetch new items via
`httpRequestWithAuthentication`; return `null` when nothing is new, else
`[this.helpers.returnJsonArray(items)]`.

**Webhook:** declare `webhooks: [{ name:'default', httpMethod:'POST', responseMode:
'onReceived', path:'webhook' }]`; implement `webhookMethods.default.{checkExists,
create, delete}` (register/unregister with the API via `getNodeWebhookUrl('default')`,
store id in static data); implement `async webhook(this: IWebhookFunctions)` returning
`{ workflowData: [this.helpers.returnJsonArray(this.getBodyData())] }`.

Then add `.node.json` + placeholder `.svg`, the credential if needed, register in
`package.json` `n8n.nodes`, run build + lint, and report.
