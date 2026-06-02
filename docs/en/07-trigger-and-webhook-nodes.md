# 07 — Trigger & Webhook Nodes

So far we built **action** nodes (they run when reached in a workflow). **Trigger**
nodes *start* a workflow. There are two main kinds you can build:

- **Polling triggers** — n8n calls your `poll()` on a schedule; you check the API for
  new data and emit items when there's something new.
- **Webhook triggers** — your node registers an HTTP endpoint; when the external
  service POSTs to it, your `webhook()` runs and starts the workflow.

A node becomes a trigger by setting `group: ['trigger']` and implementing the
matching method.

## Polling trigger

```typescript
import type {
  IPollFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
} from 'n8n-workflow';

export class MyPollingTrigger implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'My Polling Trigger',
    name: 'myPollingTrigger',
    icon: 'file:icon.svg',
    group: ['trigger'],
    version: 1,
    description: 'Starts the workflow when new items appear',
    defaults: { name: 'My Polling Trigger' },
    polling: true,                 // enables the polling schedule UI
    inputs: [],                    // triggers have NO inputs
    outputs: ['main'],
    credentials: [{ name: 'myApi', required: true }],
    properties: [
      // your filters, e.g. which list/board to watch
    ],
  };

  async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
    // Persist a cursor between runs (last seen id / timestamp).
    const webhookData = this.getWorkflowStaticData('node');
    const lastId = (webhookData.lastId as string) ?? '';

    const response = await this.helpers.httpRequestWithAuthentication.call(
      this, 'myApi',
      { url: 'https://api.example.com/items', qs: { since: lastId }, json: true },
    );

    const items = (response.items as Array<{ id: string }>) ?? [];
    if (items.length === 0) {
      return null;               // returning null = "nothing new, don't trigger"
    }

    webhookData.lastId = items[items.length - 1].id;  // advance the cursor
    return [this.helpers.returnJsonArray(items)];
  }
}
```

Key points:

- **`inputs: []`** — triggers don't receive data.
- **`polling: true`** — n8n shows a polling-interval option and calls `poll()` on
  that schedule.
- **`this.getWorkflowStaticData('node')`** — persistent per-node storage to remember
  what you've already seen, so you only emit *new* items.
- **Return `null`** when there's nothing new so the workflow doesn't fire.

## Webhook trigger

The node registers a webhook URL; the external service calls it.

```typescript
import type {
  IHookFunctions,
  IWebhookFunctions,
  IWebhookResponseData,
  INodeType,
  INodeTypeDescription,
} from 'n8n-workflow';

export class MyWebhookTrigger implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'My Webhook Trigger',
    name: 'myWebhookTrigger',
    icon: 'file:icon.svg',
    group: ['trigger'],
    version: 1,
    description: 'Starts the workflow on an incoming webhook',
    defaults: { name: 'My Webhook Trigger' },
    inputs: [],
    outputs: ['main'],
    credentials: [{ name: 'myApi', required: true }],
    webhooks: [
      {
        name: 'default',
        httpMethod: 'POST',
        responseMode: 'onReceived',
        path: 'webhook',
      },
    ],
    properties: [
      { displayName: 'Event', name: 'event', type: 'options',
        options: [{ name: 'Created', value: 'created' }], default: 'created' },
    ],
  };

  // Lifecycle hooks: register/unregister the webhook with the external API.
  webhookMethods = {
    default: {
      async checkExists(this: IHookFunctions): Promise<boolean> {
        const data = this.getWorkflowStaticData('node');
        return data.webhookId !== undefined;
      },
      async create(this: IHookFunctions): Promise<boolean> {
        const webhookUrl = this.getNodeWebhookUrl('default');
        const res = await this.helpers.httpRequestWithAuthentication.call(
          this, 'myApi',
          { method: 'POST', url: 'https://api.example.com/webhooks',
            body: { url: webhookUrl }, json: true },
        );
        this.getWorkflowStaticData('node').webhookId = res.id;
        return true;
      },
      async delete(this: IHookFunctions): Promise<boolean> {
        const data = this.getWorkflowStaticData('node');
        await this.helpers.httpRequestWithAuthentication.call(
          this, 'myApi',
          { method: 'DELETE', url: `https://api.example.com/webhooks/${data.webhookId}` },
        );
        delete data.webhookId;
        return true;
      },
    },
  };

  // Runs when the external service POSTs to the webhook URL.
  async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
    const body = this.getBodyData();
    return {
      workflowData: [this.helpers.returnJsonArray(body)],
    };
  }
}
```

Key points:

- **`webhooks[]`** declares the endpoint (`httpMethod`, `path`, `responseMode`).
- **`webhookMethods.default`** lifecycle hooks tell the external API to start/stop
  sending events (`checkExists`, `create`, `delete`). Use them when the third-party
  service needs to be told your webhook URL.
- **`this.getNodeWebhookUrl('default')`** returns the URL to register.
- **`webhook()`** transforms the incoming request into workflow items via
  `workflowData`.

## `usableAsTool` — expose a node to AI Agents

Add `usableAsTool: true` to a normal action node's description (both our example
nodes have it). The node then appears as a callable **tool** for n8n's AI Agent
nodes, which decide when to invoke it and with what parameters. No extra method is
required — n8n derives the tool schema from your `properties`.

```typescript
description: INodeTypeDescription = {
  // ...
  usableAsTool: true,
};
```

Next: run your node in a real n8n instance →
[08 — Testing locally](08-testing-locally.md).
