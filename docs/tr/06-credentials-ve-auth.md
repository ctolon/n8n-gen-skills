# 06 — Credentials & Kimlik Doğrulama

Credential'lar, node'unuzun bir API ile konuşmak için kullandığı gizli bilgileri
tutar. n8n bunları workflow'lardan ayrı, şifreli saklar; böylece kullanıcılar bir kez
girip yeniden kullanır. Bir credential, `credentials/` altındaki bir
`*.credentials.ts` dosyasında **`ICredentialType`**'ı uygulayan bir sınıftır.

Çalışan örnek: [`../../example-node/credentials/WeatherApi.credentials.ts`](../../example-node/credentials/WeatherApi.credentials.ts).

## Bir credential'ın anatomisi

```typescript
import type {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

export class WeatherApi implements ICredentialType {
  name = 'weatherApi';            // dahili id — node'lar bunu referans alır
  displayName = 'Weather API';    // credential UI'ındaki etiket
  documentationUrl = 'https://openweathermap.org/appid'; // isteğe bağlı yardım linki

  properties: INodeProperties[] = [ /* kullanıcının doldurduğu alanlar */ ];
  authenticate: IAuthenticateGeneric = { /* gizliyi nasıl ekleyeceğin */ };
  test: ICredentialTestRequest = { /* n8n credential'ı nasıl doğrular */ };
}
```

Bir node, description'ı üzerinden bir credential'a dahil olur:

```typescript
credentials: [{ name: 'weatherApi', required: true }],
```

> **`documentationUrl` notu:** community-node ESLint eklentisinin bu alanda
> çakışabilen iki kuralı var (hem camelCase bir değer hem de bir HTTP URL ister).
> Bununla karşılaşırsanız, ya tam URL'i tutup `.eslintrc.js` içinde
> `n8n-nodes-base/cred-class-field-documentation-url-miscased` kuralını kapatın
> (örnek paketin yaptığı gibi), ya da alanı tamamen kaldırın.

## `properties` — credential formu

Node property'leriyle aynı `INodeProperties` şekli. Gizlileri
`typeOptions.password` ile maskeleyin:

```typescript
properties: INodeProperties[] = [
  {
    displayName: 'API Key',
    name: 'apiKey',
    type: 'string',
    typeOptions: { password: true },
    default: '',
    required: true,
    description: 'OpenWeatherMap API anahtarınız',
  },
];
```

Bu değerlere başka yerlerde `={{$credentials.apiKey}}` ifadesiyle referans verin.

## `authenticate` — gizliyi her isteğe ekle

Çoğu API için **generic** authenticator, gizliyi her isteğe enjekte eder.
Declarative'dir ve hem declarative hem programmatic node'larda çalışır (ikincisi
`httpRequestWithAuthentication` aracılığıyla).

### Query string'te API key (bizim örnek)

```typescript
authenticate: IAuthenticateGeneric = {
  type: 'generic',
  properties: {
    qs: { appid: '={{$credentials.apiKey}}' },
  },
};
```

### Header'da API key / token

```typescript
authenticate: IAuthenticateGeneric = {
  type: 'generic',
  properties: {
    headers: { 'X-API-Key': '={{$credentials.apiKey}}' },
  },
};
```

### Bearer token

```typescript
authenticate: IAuthenticateGeneric = {
  type: 'generic',
  properties: {
    headers: { Authorization: '=Bearer {{$credentials.apiKey}}' },
  },
};
```

> Baştaki `=` tüm string'i bir ifade yapar; `{{...}}` interpolasyonlu kısımdır.

### Basic auth (kullanıcı adı + parola)

```typescript
properties: INodeProperties[] = [
  { displayName: 'Username', name: 'username', type: 'string', default: '' },
  { displayName: 'Password', name: 'password', type: 'string',
    typeOptions: { password: true }, default: '' },
];

authenticate: IAuthenticateGeneric = {
  type: 'generic',
  properties: {
    auth: {
      username: '={{$credentials.username}}',
      password: '={{$credentials.password}}',
    },
  },
};
```

### Gövdede (body) gizli

```typescript
authenticate: IAuthenticateGeneric = {
  type: 'generic',
  properties: { body: { token: '={{$credentials.apiKey}}' } },
};
```

## `test` — credential'ı doğrula

`test`, kullanıcı **Save** (veya "Test") tıkladığında n8n'in çalıştırdığı bir isteği
tanımlar. 2xx dönerse credential geçerli işaretlenir.

```typescript
test: ICredentialTestRequest = {
  request: {
    baseURL: 'https://api.openweathermap.org',
    url: '/data/2.5/weather',
    qs: { q: 'London' },   // API anahtarı `authenticate` tarafından eklenir
  },
};
```

Yanıt üzerinde de doğrulama yapabilirsiniz:

```typescript
test: ICredentialTestRequest = {
  request: { baseURL: 'https://api.example.com', url: '/me' },
  rules: [
    { type: 'responseSuccessBody', properties: {
      key: 'error', value: 'invalid_key', message: 'Geçersiz API anahtarı' } },
  ],
};
```

## OAuth2

OAuth2 için yerleşik `oAuth2Api` credential'ını **extend** edin; token değişimi ve
yenilemesini n8n yönetsin:

```typescript
import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class MyServiceOAuth2Api implements ICredentialType {
  name = 'myServiceOAuth2Api';
  extends = ['oAuth2Api'];          // OAuth2 makinesini devral
  displayName = 'My Service OAuth2 API';
  documentationUrl = 'https://example.com/docs/oauth';
  properties: INodeProperties[] = [
    { displayName: 'Grant Type', name: 'grantType', type: 'hidden',
      default: 'authorizationCode' },
    { displayName: 'Authorization URL', name: 'authUrl', type: 'hidden',
      default: 'https://example.com/oauth/authorize' },
    { displayName: 'Access Token URL', name: 'accessTokenUrl', type: 'hidden',
      default: 'https://example.com/oauth/token' },
    { displayName: 'Scope', name: 'scope', type: 'hidden', default: 'read write' },
    { displayName: 'Auth URI Query Parameters', name: 'authQueryParameters',
      type: 'hidden', default: '' },
    { displayName: 'Authentication', name: 'authentication', type: 'hidden',
      default: 'body' },
  ];
}
```

Node sonra `credentials: [{ name: 'myServiceOAuth2Api', required: true }]`'i referans
alır ve `httpRequestWithAuthentication` kullanır — n8n token'ı ekler ve yeniler.

`extend` edebileceğiniz diğer yerleşikler: `oAuth1Api`, `httpBasicAuth`,
`httpHeaderAuth`, `httpQueryAuth`.

## Programmatic node'da credential kullanma

```typescript
// En kolayı: helper'ın credential'ı uygulamasına izin verin.
const data = await this.helpers.httpRequestWithAuthentication.call(
  this, 'weatherApi', options,
);

// Veya ham credential değerlerini kendiniz okuyun:
const creds = await this.getCredentials('weatherApi');
const apiKey = creds.apiKey as string;
```

Credential değerlerini asla loglamayın. `typeOptions.password` ile maskeleyin ve
output JSON'a koymaktan kaçının.

Sonraki: trigger ve webhook node'ları →
[07 — Trigger & webhook](07-trigger-ve-webhook-node.md).
