# 07 — Trigger & Webhook Node'ları

Şu ana kadar **action** node'ları inşa ettik (workflow'da sıra geldiğinde
çalışırlar). **Trigger** node'ları bir workflow'u *başlatır*. İnşa edebileceğiniz iki
ana tür var:

- **Polling trigger'lar** — n8n `poll()`'unuzu zamanlamayla çağırır; API'yi yeni veri
  için kontrol eder ve yeni bir şey olduğunda item yayarsınız.
- **Webhook trigger'lar** — node'unuz bir HTTP endpoint'i kaydeder; dış servis ona
  POST yaptığında `webhook()`'unuz çalışır ve workflow'u başlatır.

Bir node, `group: ['trigger']` ayarlayıp ilgili metodu uygulayarak trigger olur.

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
    description: 'Yeni item belirdiğinde workflow\'u başlatır',
    defaults: { name: 'My Polling Trigger' },
    polling: true,                 // polling zamanlama UI'ını etkinleştirir
    inputs: [],                    // trigger'ların input'u YOKTUR
    outputs: ['main'],
    credentials: [{ name: 'myApi', required: true }],
    properties: [
      // filtreleriniz, ör. hangi liste/board izlenecek
    ],
  };

  async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
    // Çalıştırmalar arasında bir imleç sakla (son görülen id / zaman damgası).
    const webhookData = this.getWorkflowStaticData('node');
    const lastId = (webhookData.lastId as string) ?? '';

    const response = await this.helpers.httpRequestWithAuthentication.call(
      this, 'myApi',
      { url: 'https://api.example.com/items', qs: { since: lastId }, json: true },
    );

    const items = (response.items as Array<{ id: string }>) ?? [];
    if (items.length === 0) {
      return null;               // null döndürmek = "yeni bir şey yok, tetikleme"
    }

    webhookData.lastId = items[items.length - 1].id;  // imleci ilerlet
    return [this.helpers.returnJsonArray(items)];
  }
}
```

Önemli noktalar:

- **`inputs: []`** — trigger'lar veri almaz.
- **`polling: true`** — n8n bir polling-aralığı seçeneği gösterir ve `poll()`'u o
  zamanlamayla çağırır.
- **`this.getWorkflowStaticData('node')`** — zaten gördüklerinizi hatırlamak için
  node başına kalıcı depolama; böylece yalnızca *yeni* item'ları yayarsınız.
- Yeni bir şey yoksa **`null` döndürün** ki workflow tetiklenmesin.

## Webhook trigger

Node bir webhook URL'i kaydeder; dış servis onu çağırır.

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
    description: 'Gelen bir webhook\'ta workflow\'u başlatır',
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

  // Yaşam döngüsü hook'ları: webhook'u dış API'de kaydet/kayıttan çıkar.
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

  // Dış servis webhook URL'ine POST yaptığında çalışır.
  async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
    const body = this.getBodyData();
    return {
      workflowData: [this.helpers.returnJsonArray(body)],
    };
  }
}
```

Önemli noktalar:

- **`webhooks[]`** endpoint'i tanımlar (`httpMethod`, `path`, `responseMode`).
- **`webhookMethods.default`** yaşam döngüsü hook'ları dış API'ye olay göndermeye
  başlamasını/durdurmasını söyler (`checkExists`, `create`, `delete`). Üçüncü taraf
  servise webhook URL'inizin bildirilmesi gerektiğinde kullanın.
- **`this.getNodeWebhookUrl('default')`** kaydedilecek URL'i döndürür.
- **`webhook()`** gelen isteği `workflowData` ile workflow item'larına dönüştürür.

## `usableAsTool` — bir node'u AI Agent'lara aç

Normal bir action node'un description'ına `usableAsTool: true` ekleyin (her iki örnek
node'umuzda var). Node, n8n'in AI Agent node'ları için çağrılabilir bir **tool**
olarak görünür; Agent onu ne zaman ve hangi parametrelerle çağıracağına karar verir.
Ekstra bir metoda gerek yok — n8n tool şemasını `properties`'inizden türetir.

```typescript
description: INodeTypeDescription = {
  // ...
  usableAsTool: true,
};
```

Sonraki: node'unuzu gerçek bir n8n'de çalıştırın →
[08 — Lokal test](08-lokal-test.md).
