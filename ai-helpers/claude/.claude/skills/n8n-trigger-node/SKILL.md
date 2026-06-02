---
name: n8n-trigger-node
description: Build an n8n trigger node that starts a workflow — a polling trigger (poll() on a schedule) or a webhook trigger (registers an HTTP endpoint). Use when the integration should react to external events or new data. Covers group ['trigger'], polling, webhooks[], webhookMethods, getWorkflowStaticData, and IPollFunctions/IWebhookFunctions.
---

# Build an n8n trigger node

Trigger nodes start workflows. Two kinds. Full reference:
`.claude/skills/n8n-node-reference/references/n8n-node-reference.md` §9. Triggers have `group: ['trigger']` and
`inputs: []`.

## Polling trigger

n8n calls `poll()` on a schedule. Track a cursor in static data; return `null` when
nothing is new.

```typescript
import type {
  IPollFunctions, INodeExecutionData, INodeType, INodeTypeDescription,
} from 'n8n-workflow';

export class MyTrigger implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'My Trigger', name: 'myTrigger', icon: 'file:icon.svg',
    group: ['trigger'], version: 1, description: 'Starts on new items',
    defaults: { name: 'My Trigger' },
    polling: true,
    inputs: [], outputs: ['main'],
    credentials: [{ name: 'myApi', required: true }],
    properties: [ /* filters */ ],
  };

  async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
    const staticData = this.getWorkflowStaticData('node');
    const lastId = (staticData.lastId as string) ?? '';
    const res = await this.helpers.httpRequestWithAuthentication.call(
      this, 'myApi', { url: 'https://api.example.com/items', qs: { since: lastId }, json: true });
    const items = (res.items as Array<{ id: string }>) ?? [];
    if (items.length === 0) return null;
    staticData.lastId = items[items.length - 1].id;
    return [this.helpers.returnJsonArray(items)];
  }
}
```

## Webhook trigger

Register an endpoint; the external service POSTs to it. Use `webhookMethods` to
register/unregister with the API.

```typescript
import type {
  IHookFunctions, IWebhookFunctions, IWebhookResponseData, INodeType, INodeTypeDescription,
} from 'n8n-workflow';

export class MyWebhook implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'My Webhook', name: 'myWebhook', icon: 'file:icon.svg',
    group: ['trigger'], version: 1, description: 'Starts on a webhook',
    defaults: { name: 'My Webhook' },
    inputs: [], outputs: ['main'],
    credentials: [{ name: 'myApi', required: true }],
    webhooks: [{ name: 'default', httpMethod: 'POST', responseMode: 'onReceived', path: 'webhook' }],
    properties: [ /* event filters */ ],
  };

  webhookMethods = {
    default: {
      async checkExists(this: IHookFunctions): Promise<boolean> {
        return this.getWorkflowStaticData('node').webhookId !== undefined;
      },
      async create(this: IHookFunctions): Promise<boolean> {
        const url = this.getNodeWebhookUrl('default');
        const res = await this.helpers.httpRequestWithAuthentication.call(
          this, 'myApi', { method: 'POST', url: 'https://api.example.com/webhooks', body: { url }, json: true });
        this.getWorkflowStaticData('node').webhookId = res.id;
        return true;
      },
      async delete(this: IHookFunctions): Promise<boolean> {
        const data = this.getWorkflowStaticData('node');
        await this.helpers.httpRequestWithAuthentication.call(
          this, 'myApi', { method: 'DELETE', url: `https://api.example.com/webhooks/${data.webhookId}` });
        delete data.webhookId;
        return true;
      },
    },
  };

  async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
    return { workflowData: [this.helpers.returnJsonArray(this.getBodyData())] };
  }
}
```

## Rules
- `group: ['trigger']`, `inputs: []`. Polling needs `polling: true` + `poll()`; webhook
  needs `webhooks[]` + `webhook()` (+ `webhookMethods` if the API must be told the URL).
- Use `getWorkflowStaticData('node')` for cursors / stored webhook ids.
- Register the compiled path in `package.json` `n8n.nodes`; build + lint must pass.
