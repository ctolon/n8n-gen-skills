---
name: 'n8n Credential Files'
description: 'Conventions for n8n credential files'
applyTo: 'credentials/**/*.ts'
---

# n8n credential file rules

These apply to every `credentials/**/*.ts`. Full reference in
`.github/copilot-instructions.md`.

## Structure
- One class implementing `ICredentialType`. Set `name` (camelCase, referenced by nodes
  via `credentials: [{ name }]`), `displayName`, optional `documentationUrl`.
- `properties: INodeProperties[]` — the form fields. **Mask secrets** with
  `typeOptions: { password: true }`.
- `authenticate: IAuthenticateGeneric` with `type: 'generic'` and one of `qs` /
  `headers` / `body` / `auth`. Use `={{$credentials.<field>}}` expressions.
- `test: ICredentialTestRequest` — a request n8n runs to validate the credential.

## Auth patterns
- API key (query): `qs: { appid: '={{$credentials.apiKey}}' }`
- Header: `headers: { 'X-API-Key': '={{$credentials.apiKey}}' }`
- Bearer: `headers: { Authorization: '=Bearer {{$credentials.apiKey}}' }`
- Basic: `auth: { username: '={{$credentials.username}}', password: '={{$credentials.password}}' }`
- OAuth2: `extends = ['oAuth2Api']` plus hidden `grantType`, `authUrl`,
  `accessTokenUrl`, `scope`, `authQueryParameters`, `authentication`.

## Lint caveat
`documentationUrl` can trigger conflicting rules (`*-miscased` vs `*-not-http-url`).
Keep the full https URL and disable
`n8n-nodes-base/cred-class-field-documentation-url-miscased` for `credentials/**` in
`.eslintrc.js`, or omit the field.

## Never
Never log or output credential values; never store secrets unmasked.
