# 03 — Declarative-Style Node İnşa Etme

**Declarative** stil, her API isteğini veri olarak (bir `routing` objesi) tanımlar.
n8n isteği sizin için oluşturup gönderir — `execute()` metodu yoktur. REST API'ler
için önerilen stildir.

OpenWeatherMap'in "güncel hava durumu" endpoint'ini çağıran **Weather API** node'unu
inşa edeceğiz. Tam dosya:
[`../../example-node/nodes/WeatherApi/WeatherApi.node.ts`](../../example-node/nodes/WeatherApi/WeatherApi.node.ts).

## Adım 1 — Import'lar ve sınıf kabuğu

Declarative node'lar yalnızca tip import'larına ihtiyaç duyar:

```typescript
import type { INodeType, INodeTypeDescription } from 'n8n-workflow';

export class WeatherApi implements INodeType {
  description: INodeTypeDescription = {
    // ...temel detaylar + properties buraya
  };
}
```

## Adım 2 — Temel node detayları

```typescript
description: INodeTypeDescription = {
  displayName: 'Weather API',
  name: 'weatherApi',
  icon: 'file:weatherApi.svg',
  group: ['transform'],
  version: 1,
  subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
  description: 'OpenWeatherMap\'ten güncel hava durumu al (declarative stil)',
  defaults: { name: 'Weather API' },
  usableAsTool: true,
  inputs: ['main'],
  outputs: ['main'],
  credentials: [{ name: 'weatherApi', required: true }],
  requestDefaults: {
    baseURL: 'https://api.openweathermap.org',
    headers: { Accept: 'application/json' },
  },
  properties: [ /* Adım 3+ */ ],
};
```

Çıplak iskelete göre yeni olanlar:

- **`subtitle`** — canvas'ta node başlığının altında gösterilen bir expression.
- **`usableAsTool: true`** — AI Agent node'larının bu node'u bir araç (tool) olarak
  çağırmasını sağlar.
- **`requestDefaults`** — declarative node'ların kalbi. Aşağıdaki `routing`
  bloklarından oluşturulan her istek bu `baseURL`'i ve bu header'ları devralır.
  Credential (`weatherApi`) otomatik uygulanır.

Tüm bu özelliklerin alan alan anlamı:
[05 — Properties referansı](05-node-properties-referansi.md).

## Adım 3 — Resource (kaynak) seçici

Bir "resource" işlemleri gruplar. Birini sunuyoruz:

```typescript
{
  displayName: 'Resource',
  name: 'resource',
  type: 'options',
  noDataExpression: true,
  options: [
    { name: 'Current Weather', value: 'currentWeather' },
  ],
  default: 'currentWeather',
},
```

`noDataExpression: true` "expression" geçişini gizler — bir resource sabit bir UI
seçimidir, asla çalışma anı ifadesi değildir.

## Adım 4 — `routing` ile operation (işlem)

Operation, declarative sihrin yaşandığı yerdir. `routing.request` objesi HTTP
çağrısını tanımlar:

```typescript
{
  displayName: 'Operation',
  name: 'operation',
  type: 'options',
  noDataExpression: true,
  displayOptions: {
    show: { resource: ['currentWeather'] },   // sadece bu resource için göster
  },
  options: [
    {
      name: 'Get',
      value: 'get',
      action: 'Get current weather for a city',
      description: 'Bir şehir için güncel hava durumunu al',
      routing: {
        request: {
          method: 'GET',
          url: '/data/2.5/weather',   // requestDefaults.baseURL'e eklenir
        },
      },
    },
  ],
  default: 'get',
},
```

Kullanıcı bu işlemle node'u çalıştırdığında, n8n credential uygulanmış hâlde
`GET https://api.openweathermap.org/data/2.5/weather` gönderir.

## Adım 5 — İsteği besleyen zorunlu bir parametre

Şehir zorunludur ve `q` query string'ine gitmelidir. Alan düzeyindeki `routing`,
operation'ın isteğine birleşir:

```typescript
{
  displayName: 'City',
  name: 'city',
  type: 'string',
  required: true,
  default: '',
  placeholder: 'Istanbul',
  description: 'Şehir adı, isteğe bağlı ülke koduyla, ör. "Istanbul,TR"',
  displayOptions: {
    show: { resource: ['currentWeather'], operation: ['get'] },
  },
  routing: {
    request: {
      qs: { q: '={{$value}}' },   // $value = bu alanın değeri
    },
  },
},
```

- **`={{$value}}`** kullanıcının yazdığı değere çözülen bir ifadedir.
- `routing.request.qs` query string parametreleri ekler. n8n tüm alan routing'lerini
  operation routing'iyle tek bir istekte birleştirir.

## Adım 6 — Collection ile isteğe bağlı parametreler

UI'ı temiz tutmak için isteğe bağlı alanları bir "Additional Fields" collection
altında gruplayın:

```typescript
{
  displayName: 'Additional Fields',
  name: 'additionalFields',
  type: 'collection',
  placeholder: 'Add Field',
  default: {},
  displayOptions: {
    show: { resource: ['currentWeather'], operation: ['get'] },
  },
  options: [
    {
      displayName: 'Units',
      name: 'units',
      type: 'options',
      options: [
        { name: 'Metric (°C)', value: 'metric' },
        { name: 'Imperial (°F)', value: 'imperial' },
        { name: 'Standard (K)', value: 'standard' },
      ],
      default: 'metric',
      routing: { request: { qs: { units: '={{$value}}' } } },
    },
    {
      displayName: 'Language',
      name: 'lang',
      type: 'string',
      default: 'en',
      description: 'İki harfli dil kodu, ör. "tr"',
      routing: { request: { qs: { lang: '={{$value}}' } } },
    },
  ],
},
```

Collection içindeki her option kendi `routing`'ini taşıyabilir. Kullanıcı alanı
eklemezse o query parametresi gönderilmez.

## Routing yetenekleri özet tablosu

`routing.request`, bir HTTP isteğinden beklediğiniz her şeyi kabul eder ve hepsi
ifade-duyarlıdır:

| Alan | Amaç | Örnek |
|------|------|-------|
| `method` | HTTP metodu | `'POST'` |
| `url` | Yol (`baseURL`'e eklenir) | `'=/users/{{$value}}'` |
| `qs` | Query string parametreleri | `{ q: '={{$value}}' }` |
| `body` | İstek gövdesi | `{ name: '={{$value}}' }` |
| `headers` | İstek başına header | `{ 'X-Trace': '={{$json.id}}' }` |

Ayrıca yanıtları `routing.output` ile (ör. iç içe bir diziyi çıkarmak için
`postReceive`) işleyebilir ve `routing.operations.pagination` ile sayfalama
yapabilirsiniz. Gelişmiş routing için n8n declarative referansına bakın.

## Adım 7 — Build & test

```bash
npm run build
npm run lint
npm run dev      # veya ~/.n8n/custom yöntemini kullanın (bölüm 08)
```

Sonra n8n'de: OpenWeatherMap anahtarınızla bir **Weather API** credential'ı ekleyin,
**Weather API** node'unu bırakın, City = `Istanbul,TR` ayarlayın, çalıştırın ve JSON
çıktısını inceleyin.

Sonraki: aynı node'un **programmatic** hâli →
[04 — Programmatic node](04-programmatic-style-node.md).
