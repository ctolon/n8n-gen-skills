# 04 — Programmatic-Style Node İnşa Etme

**Programmatic** stil size tam bir `async execute()` metodu verir: input item'ları
okursunuz, isteği kendiniz oluşturup gönderirsiniz, yanıtı dönüştürür ve hataları
yönetirsiniz. Declarative routing motorunun ifade edemeyeceği mantık gerektiğinde
kullanın (pagination döngüleri, dallanma, yanıt yeniden şekillendirme, zincirleme
çağrılar, HTTP dışı işler).

Aynı hava durumu sorgusunu **Weather Tool** olarak yeniden inşa ediyoruz. Tam dosya:
[`../../example-node/nodes/WeatherTool/WeatherTool.node.ts`](../../example-node/nodes/WeatherTool/WeatherTool.node.ts).

## Adım 1 — Import'lar

```typescript
import type {
  IDataObject,
  IExecuteFunctions,
  IHttpRequestOptions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
} from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
```

- **`IExecuteFunctions`** — `execute()` içindeki `this` bağlamı; parametreler, input
  verisi, helper'lar ve credential'lara açılan kapınız.
- **`INodeExecutionData`** — item şekli (`{ json, binary?, pairedItem? }`).
- **`IHttpRequestOptions`** — tip güvenli istek seçenekleri objesi.
- **`NodeOperationError`** — kullanıcıya yönelik hatalar için bunu fırlatın
  (upstream API hataları için `NodeApiError`).

## Adım 2 — Description (yalnızca UI — routing yok)

`properties`, declarative node'dakine neredeyse aynıdır, ancak **hiçbir `routing`
yoktur** — bu değerleri `execute()` metodu okur.

```typescript
export class WeatherTool implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Weather Tool',
    name: 'weatherTool',
    icon: 'file:weatherTool.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
    description: 'OpenWeatherMap\'ten güncel hava durumu al (programmatic stil)',
    defaults: { name: 'Weather Tool' },
    usableAsTool: true,
    inputs: ['main'],
    outputs: ['main'],
    credentials: [{ name: 'weatherApi', required: true }],
    properties: [
      { displayName: 'Resource', name: 'resource', type: 'options',
        noDataExpression: true,
        options: [{ name: 'Current Weather', value: 'currentWeather' }],
        default: 'currentWeather' },
      { displayName: 'Operation', name: 'operation', type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['currentWeather'] } },
        options: [{ name: 'Get', value: 'get',
          action: 'Get current weather for a city',
          description: 'Bir şehir için güncel hava durumunu al' }],
        default: 'get' },
      { displayName: 'City', name: 'city', type: 'string', required: true,
        default: '', placeholder: 'Istanbul',
        displayOptions: { show: { resource: ['currentWeather'], operation: ['get'] } } },
      { displayName: 'Units', name: 'units', type: 'options',
        options: [
          { name: 'Metric (°C)', value: 'metric' },
          { name: 'Imperial (°F)', value: 'imperial' },
          { name: 'Standard (K)', value: 'standard' },
        ],
        default: 'metric',
        displayOptions: { show: { resource: ['currentWeather'], operation: ['get'] } } },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    // Adım 3
  }
}
```

## Adım 3 — `execute()` metodu, satır satır

```typescript
async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
  // 1. Önceki node'dan tüm item'ları al.
  const items = this.getInputData();
  const returnData: INodeExecutionData[] = [];

  // 2. Resource/operation tüm item'lar için aynı — index 0'da bir kez oku.
  const resource = this.getNodeParameter('resource', 0) as string;
  const operation = this.getNodeParameter('operation', 0) as string;

  // 3. Her input item üzerinde döngü kur ki node bir liste üzerinde çalışsın.
  for (let i = 0; i < items.length; i++) {
    try {
      if (resource !== 'currentWeather' || operation !== 'get') {
        throw new NodeOperationError(
          this.getNode(),
          `"${resource}" kaynağında "${operation}" işlemi desteklenmiyor`,
          { itemIndex: i },
        );
      }

      // 4. Item başına parametreleri oku (index i ifadeleri satır başına çözer).
      const city = this.getNodeParameter('city', i) as string;
      const units = this.getNodeParameter('units', i) as string;

      // 5. İsteği oluştur.
      const options: IHttpRequestOptions = {
        method: 'GET',
        baseURL: 'https://api.openweathermap.org',
        url: '/data/2.5/weather',
        qs: { q: city, units },
        json: true,
      };

      // 6. Credential otomatik uygulanarak gönder.
      const responseData = (await this.helpers.httpRequestWithAuthentication.call(
        this, 'weatherApi', options,
      )) as IDataObject;

      // 7. Yanıtı sar ve item bağlantısını koru.
      const executionData = this.helpers.constructExecutionMetaData(
        this.helpers.returnJsonArray(responseData),
        { itemData: { item: i } },
      );
      returnData.push(...executionData);
    } catch (error) {
      // 8. Node'un "Continue On Fail" ayarına uy.
      if (this.continueOnFail()) {
        const executionData = this.helpers.constructExecutionMetaData(
          this.helpers.returnJsonArray({ error: (error as Error).message }),
          { itemData: { item: i } },
        );
        returnData.push(...executionData);
        continue;
      }
      throw error;
    }
  }

  // 9. 2 boyutlu dizi döndür: dış = output'lar, iç = item'lar.
  return [returnData];
}
```

### Anahtar API'ler açıklaması

| Çağrı | Ne yapar |
|-------|----------|
| `this.getInputData()` | Gelen bağlantılardan `INodeExecutionData[]` döndürür. |
| `this.getNodeParameter(name, i)` | Bir parametreyi okur, item `i` için ifadeleri çözer. |
| `this.getNode()` | Mevcut node (hata oluştururken gerekir). |
| `this.helpers.httpRequestWithAuthentication.call(this, credName, options)` | İsimli credential enjekte edilmiş HTTP isteği gönderir. Kimliksiz çağrılar için `this.helpers.httpRequest`. |
| `this.helpers.returnJsonArray(data)` | Düz JSON'u `INodeExecutionData[]`'e sarar. |
| `this.helpers.constructExecutionMetaData(data, { itemData })` | Output item'ları kaynak item'a bağlı tutmak için `pairedItem` metadata ekler (n8n veri eşlemesi için kritik). |
| `this.continueOnFail()` | Kullanıcı node'da "Continue On Fail" etkinleştirdiyse `true`. |

### Neden 2 boyutlu dönüş değeri?

`execute()`, `INodeExecutionData[][]` döndürür. **Dış** dizi her **output** için bir
giriştir (çoğu node tek bir `main` output'a sahiptir → `return [returnData]`). **İç**
dizi o output için item listesidir. İki output'lu bir node (ör. IF tarzı)
`[trueItems, falseItems]` döndürür.

## Adım 4 — Hata yönetimi

- Node'un kendi yapılandırması veya input'uyla ilgili problemler için
  **`NodeOperationError`** fırlatın (ör. desteklenmeyen işlem, eksik alan).
- Bir HTTP/API çağrısı başarısız olduğunda **`NodeApiError(this.getNode(), error,
  { itemIndex })`** fırlatın; n8n upstream hatasını düzgün gösterir.
- Daima `this.continueOnFail()`'i kontrol edin ve etkinse fırlatmak yerine bir
  `{ error }` item'ı ekleyin — bu kullanıcıların dayanıklı workflow'lar kurmasını
  sağlar.

## Declarative vs programmatic — hangisini seçmeli

Şu durumlardan birine ihtiyacınız yoksa **declarative**'i seçin:

- Bir imleç tükenene kadar dönen pagination.
- Tek bir işlemde birkaç endpoint çağırıp sonuçları birleştirmek.
- Çıktıdan önce ağır yanıt yeniden şekillendirmesi.
- Çalışma anında *hangi* isteğin gönderileceğine karar veren koşullu mantık.
- Binary veri, dosya veya HTTP dışı protokollerle çalışmak.

Sonraki: her property alanı ve tipi detayıyla →
[05 — Properties referansı](05-node-properties-referansi.md).
