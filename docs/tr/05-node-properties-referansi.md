# 05 — Node Properties Referansı

Kullanıcının bir node üzerinde gördüğü ve doldurduğu her şey `properties` dizisinden
gelir: bir **`INodeProperties`** objeleri dizisi. Bu bölüm her alanı ve her property
`type`'ını belgeler.

## `INodeProperties` objesi

```typescript
{
  displayName: 'City',          // UI'da gösterilen etiket (Başlık Düzeni)
  name: 'city',                 // dahili anahtar (camelCase); getNodeParameter('city') ile okunur
  type: 'string',               // input widget'ını kontrol eder (aşağıdaki tablo)
  default: '',                  // ZORUNLU — başlangıç değeri
  required: false,              // alanı zorunlu işaretler
  description: 'Şehir adı',     // tooltip / yardım metni
  placeholder: 'Istanbul',      // input'taki soluk örnek
  hint: 'Ülke kodunu ekleyin',  // alanın altında küçük ipucu
  noDataExpression: false,      // true = expression geçişini gizle
  displayOptions: { /* ... */ },// koşullu görünürlük
  typeOptions: { /* ... */ },   // tipe özgü ekstralar
  routing: { /* ... */ },       // sadece declarative: değeri isteğe eşler
}
```

`displayName`, `name`, `type` ve `default` etkin biçimde zorunludur. Geri kalanı
isteğe bağlıdır.

## Property `type` değerleri

| `type` | Widget | Notlar |
|--------|--------|--------|
| `string` | Metin girişi | Maskeleme için `typeOptions.password: true`; çok satır için `typeOptions.rows: N`. |
| `number` | Sayı girişi | `typeOptions: { minValue, maxValue, numberPrecision }`. |
| `boolean` | Aç/kapa | Değer `true`/`false`. |
| `options` | Tekli seçim dropdown | `options: [{ name, value, description? }]` verin. |
| `multiOptions` | Çoklu seçim | Değer **dizisi** döndürür. |
| `collection` | İsteğe bağlı alanların "Add Field" grubu | Seçilen alt alanların objesini döndürür. |
| `fixedCollection` | Sabit/tekrarlanabilir alt alanlar grubu | Tekrarlanabilir satırlar için `typeOptions.multipleValues: true`. |
| `dateTime` | Tarih/saat seçici | Değer ISO string'dir. |
| `json` | JSON editörü | Ham JSON gövdeleri için. |
| `color` | Renk seçici | Hex string. |
| `resourceLocator` | "By ID / By URL / By list" seçici | Uzak bir kaynağı esnekçe seçmek için. |
| `notice` | Salt okunur bilgi banner'ı | Mesajı `displayName`'e koyun; değeri yok. |
| `hidden` | Widget yok | Kullanıcının düzenlememesi gereken bir değer taşır. |
| `credentialsSelect` | Credential dropdown | Nadir; genelde node üzerindeki `credentials` yeterli. |

### `string`

```typescript
{ displayName: 'Name', name: 'name', type: 'string', default: '' }
// password:
{ displayName: 'Token', name: 'token', type: 'string',
  typeOptions: { password: true }, default: '' }
// çok satır:
{ displayName: 'Body', name: 'body', type: 'string',
  typeOptions: { rows: 4 }, default: '' }
```

### `number`

```typescript
{ displayName: 'Limit', name: 'limit', type: 'number',
  typeOptions: { minValue: 1, maxValue: 100 }, default: 50 }
```

### `options` ve `multiOptions`

```typescript
{ displayName: 'Units', name: 'units', type: 'options',
  options: [
    { name: 'Metric', value: 'metric', description: 'Celsius' },
    { name: 'Imperial', value: 'imperial', description: 'Fahrenheit' },
  ],
  default: 'metric' }

{ displayName: 'Fields', name: 'fields', type: 'multiOptions',
  options: [
    { name: 'Temperature', value: 'temp' },
    { name: 'Humidity', value: 'humidity' },
  ],
  default: [] }   // multiOptions default'u bir dizidir
```

### `loadOptionsMethod` ile dinamik seçenekler

Dropdown içeriği bir API'den geliyorsa, çalışma anında yükleyin:

```typescript
{ displayName: 'Channel', name: 'channel', type: 'options',
  typeOptions: { loadOptionsMethod: 'getChannels' },
  default: '' }
```

```typescript
import type { ILoadOptionsFunctions, INodePropertyOptions } from 'n8n-workflow';

methods = {
  loadOptions: {
    async getChannels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
      const res = await this.helpers.httpRequestWithAuthentication.call(
        this, 'myApi', { url: 'https://api.example.com/channels', json: true },
      );
      return (res.channels as Array<{ id: string; name: string }>).map((c) => ({
        name: c.name, value: c.id,
      }));
    },
  },
};
```

`loadOptionsDependsOn: ['otherParam']`, başka bir alan değiştiğinde yeniden çeker.

### `collection` (isteğe bağlı alanlar grubu)

```typescript
{ displayName: 'Additional Fields', name: 'additionalFields',
  type: 'collection', placeholder: 'Add Field', default: {},
  options: [
    { displayName: 'Language', name: 'lang', type: 'string', default: 'en' },
  ] }
// Okuma: const extra = this.getNodeParameter('additionalFields', i) as { lang?: string };
```

### `fixedCollection` (tekrarlanabilir yapılı satırlar)

```typescript
{ displayName: 'Headers', name: 'headers', type: 'fixedCollection',
  typeOptions: { multipleValues: true }, default: {},
  options: [
    { displayName: 'Header', name: 'header',
      values: [
        { displayName: 'Name', name: 'name', type: 'string', default: '' },
        { displayName: 'Value', name: 'value', type: 'string', default: '' },
      ] },
  ] }
// Değer şekli: { header: [ { name, value }, { name, value } ] }
```

### `resourceLocator`

Kullanıcıların bir kaynağı ID, URL veya aranabilir bir listeyle tanımlamasını sağlar:

```typescript
{ displayName: 'File', name: 'fileId', type: 'resourceLocator',
  default: { mode: 'list', value: '' },
  modes: [
    { displayName: 'From List', name: 'list', type: 'list',
      typeOptions: { searchListMethod: 'searchFiles' } },
    { displayName: 'By ID', name: 'id', type: 'string' },
    { displayName: 'By URL', name: 'url', type: 'string',
      extractValue: { type: 'regex', regex: '/files/([0-9]+)' } },
  ] }
```

### `notice`

```typescript
{ displayName: 'Bu node bir OpenWeatherMap API anahtarı gerektirir.',
  name: 'notice', type: 'notice', default: '' }
```

## `displayOptions` — koşullu görünürlük

Bir alanı diğer alanların değerlerine göre göster veya gizle:

```typescript
displayOptions: {
  show: {                       // sadece TÜM koşullar eşleşince göster
    resource: ['currentWeather'],
    operation: ['get'],
  },
  hide: {                       // bunlar eşleşince gizle
    advanced: [false],
  },
}
```

Koşullar dizidir — alan, diğer parametrenin değeri dizinin **içindeyse** gösterilir.
Bir alanı yalnızca belirli bir node sürümü için göstermek üzere
`displayOptions.show: { '@version': [2] }` de kullanabilirsiniz.

## `typeOptions` — tipe özgü ekstralar

| Seçenek | Uygulandığı | Etki |
|---------|-------------|------|
| `password: true` | string | Input'u maskeler. |
| `rows: N` | string | Çok satırlı textarea. |
| `multipleValues: true` | collection/fixedCollection | Tekrarlı girişlere izin verir. |
| `minValue` / `maxValue` | number | Aralık doğrulaması. |
| `numberPrecision: N` | number | Ondalık basamak. |
| `loadOptionsMethod` | options/multiOptions | Dinamik dropdown kaynağı. |
| `loadOptionsDependsOn` | options | Listelenen parametreler değişince yeniden çeker. |
| `searchListMethod` | resourceLocator list modu | Arka plan arama metodu. |

## `noDataExpression`

`resource`/`operation` seçicilerine (ve sabit seçim olması gereken her alana)
`noDataExpression: true` koyun. "Expression" geçişini kaldırır, böylece kullanıcılar
değeri dinamik yapamaz; bu da `displayOptions` mantığını öngörülebilir tutar.

## `execute()` içinde parametre okuma

```typescript
const city = this.getNodeParameter('city', itemIndex) as string;
const units = this.getNodeParameter('units', itemIndex, 'metric') as string; // default'lu
const extra = this.getNodeParameter('additionalFields', itemIndex) as IDataObject;
```

İkinci argüman **item index**'tir (satır başına ifade çözümü için); isteğe bağlı
üçüncü argüman yedek bir default'tur.

Sonraki: kimlik doğrulama →
[06 — Credentials & auth](06-credentials-ve-auth.md).
