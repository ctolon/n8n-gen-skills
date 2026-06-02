# 06 — Credentials & Authentication

Credentials hold the secrets your node uses to talk to an API. n8n stores them
encrypted, separately from workflows, so users enter them once and reuse them. A
credential is a class implementing **`ICredentialType`** in a `*.credentials.ts`
file under `credentials/`.

Working example: [`../../example-node/credentials/WeatherApi.credentials.ts`](../../example-node/credentials/WeatherApi.credentials.ts).

## Anatomy of a credential

```typescript
import type {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

export class WeatherApi implements ICredentialType {
  name = 'weatherApi';            // internal id — nodes reference this
  displayName = 'Weather API';    // label in the credential UI
  documentationUrl = 'https://openweathermap.org/appid'; // optional help link

  properties: INodeProperties[] = [ /* the fields the user fills in */ ];
  authenticate: IAuthenticateGeneric = { /* how to attach the secret */ };
  test: ICredentialTestRequest = { /* how n8n verifies the credential */ };
}
```

A node opts into a credential through its description:

```typescript
credentials: [{ name: 'weatherApi', required: true }],
```

> **Note on `documentationUrl`:** the community-node ESLint plugin has two rules that
> can conflict on this field (it both wants a camelCase value *and* an HTTP URL). If
> you hit that, either keep the full URL and disable
> `n8n-nodes-base/cred-class-field-documentation-url-miscased` in `.eslintrc.js`
> (as the example package does), or omit the field.

## `properties` — the credential form

Same `INodeProperties` shape as node properties. Mask secrets with
`typeOptions.password`:

```typescript
properties: INodeProperties[] = [
  {
    displayName: 'API Key',
    name: 'apiKey',
    type: 'string',
    typeOptions: { password: true },
    default: '',
    required: true,
    description: 'Your OpenWeatherMap API key',
  },
];
```

Reference these values elsewhere with the expression `={{$credentials.apiKey}}`.

## `authenticate` — attach the secret to every request

For most APIs, the **generic** authenticator injects the secret into each request.
It's declarative and works for both declarative and programmatic nodes (the latter
via `httpRequestWithAuthentication`).

### API key in the query string (our example)

```typescript
authenticate: IAuthenticateGeneric = {
  type: 'generic',
  properties: {
    qs: { appid: '={{$credentials.apiKey}}' },
  },
};
```

### API key / token in a header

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

> Note the leading `=` makes the whole string an expression; `{{...}}` is the
> interpolated part.

### Basic auth (username + password)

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

### Secret in the body

```typescript
authenticate: IAuthenticateGeneric = {
  type: 'generic',
  properties: { body: { token: '={{$credentials.apiKey}}' } },
};
```

## `test` — verify the credential

`test` defines a request n8n runs when the user clicks **Save** (or "Test"). If it
returns 2xx the credential is marked valid.

```typescript
test: ICredentialTestRequest = {
  request: {
    baseURL: 'https://api.openweathermap.org',
    url: '/data/2.5/weather',
    qs: { q: 'London' },   // the API key is added by `authenticate`
  },
};
```

You can also assert on the response:

```typescript
test: ICredentialTestRequest = {
  request: { baseURL: 'https://api.example.com', url: '/me' },
  rules: [
    { type: 'responseSuccessBody', properties: {
      key: 'error', value: 'invalid_key', message: 'Invalid API key' } },
  ],
};
```

## OAuth2

For OAuth2, **extend** the built-in `oAuth2Api` credential and let n8n manage the
token exchange and refresh:

```typescript
import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class MyServiceOAuth2Api implements ICredentialType {
  name = 'myServiceOAuth2Api';
  extends = ['oAuth2Api'];          // inherit the OAuth2 machinery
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

The node then references `credentials: [{ name: 'myServiceOAuth2Api', required: true }]`
and uses `httpRequestWithAuthentication` — n8n attaches and refreshes the token.

Other built-ins you can `extend`: `oAuth1Api`, `httpBasicAuth`, `httpHeaderAuth`,
`httpQueryAuth`.

## Using credentials in a programmatic node

```typescript
// Easiest: let the helper apply the credential.
const data = await this.helpers.httpRequestWithAuthentication.call(
  this, 'weatherApi', options,
);

// Or read raw credential values yourself:
const creds = await this.getCredentials('weatherApi');
const apiKey = creds.apiKey as string;
```

Never log credential values. Mask them with `typeOptions.password` and avoid putting
them in output JSON.

Next: trigger and webhook nodes →
[07 — Triggers & webhooks](07-trigger-and-webhook-nodes.md).
