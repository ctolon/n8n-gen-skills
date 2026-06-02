---
name: n8n-credential
description: Create an n8n credential type (ICredentialType) for API authentication — API key, header/query token, Bearer, Basic, body, or OAuth2 via extends. Use when a node needs auth or when adding a new credential to an n8n-nodes-* package. Covers properties, authenticate (generic), test request, and the documentationUrl lint caveat.
---

# Create an n8n credential

A credential is a class implementing `ICredentialType` in
`credentials/<Name>.credentials.ts`. Reference: `.claude/skills/n8n-node-reference/references/n8n-node-reference.md` §8.

## Steps

1. **Create** `credentials/<Name>.credentials.ts`. Set `name` (camelCase, referenced by
   nodes), `displayName`, optional `documentationUrl`.
2. **`properties`** — the form fields. Mask secrets with `typeOptions: { password: true }`.
3. **`authenticate`** — inject the secret into every request via `qs`, `headers`, `body`,
   or `auth`.
4. **`test`** — a request n8n runs to validate the credential.
5. **Register** in `package.json` `n8n.credentials` (`dist/...js`), reference it from the
   node via `credentials: [{ name, required: true }]`, and `npm run build && npm run lint`.

## Template (API key in query string)

```typescript
import type {
  IAuthenticateGeneric, ICredentialTestRequest, ICredentialType, INodeProperties,
} from 'n8n-workflow';

export class WeatherApi implements ICredentialType {
  name = 'weatherApi';
  displayName = 'Weather API';
  documentationUrl = 'https://openweathermap.org/appid';
  properties: INodeProperties[] = [
    { displayName: 'API Key', name: 'apiKey', type: 'string',
      typeOptions: { password: true }, default: '', required: true },
  ];
  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: { qs: { appid: '={{$credentials.apiKey}}' } },
  };
  test: ICredentialTestRequest = {
    request: { baseURL: 'https://api.openweathermap.org', url: '/data/2.5/weather', qs: { q: 'London' } },
  };
}
```

## Auth variants

```typescript
// Header token:  properties: { headers: { 'X-API-Key': '={{$credentials.apiKey}}' } }
// Bearer:        properties: { headers: { Authorization: '=Bearer {{$credentials.apiKey}}' } }
// Basic:         properties: { auth: { username: '={{$credentials.username}}', password: '={{$credentials.password}}' } }
// Body:          properties: { body: { token: '={{$credentials.apiKey}}' } }
```

## OAuth2 (extend the built-in)

```typescript
export class MyOAuth2Api implements ICredentialType {
  name = 'myOAuth2Api';
  extends = ['oAuth2Api'];
  displayName = 'My OAuth2 API';
  documentationUrl = 'https://example.com/oauth';
  properties: INodeProperties[] = [
    { displayName: 'Grant Type', name: 'grantType', type: 'hidden', default: 'authorizationCode' },
    { displayName: 'Authorization URL', name: 'authUrl', type: 'hidden', default: 'https://example.com/oauth/authorize' },
    { displayName: 'Access Token URL', name: 'accessTokenUrl', type: 'hidden', default: 'https://example.com/oauth/token' },
    { displayName: 'Scope', name: 'scope', type: 'hidden', default: 'read write' },
    { displayName: 'Auth URI Query Parameters', name: 'authQueryParameters', type: 'hidden', default: '' },
    { displayName: 'Authentication', name: 'authentication', type: 'hidden', default: 'body' },
  ];
}
```
Other built-ins to `extends`: `oAuth1Api`, `httpBasicAuth`, `httpHeaderAuth`, `httpQueryAuth`.

## Lint caveat
The `documentationUrl` rules `*-miscased` and `*-not-http-url` can conflict on a full
https URL. Keep the full URL and disable
`n8n-nodes-base/cred-class-field-documentation-url-miscased` for `credentials/**` in
`.eslintrc.js`, or omit `documentationUrl`. Never log or output credential values.
