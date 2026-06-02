import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

/**
 * Credential type for the OpenWeatherMap API.
 *
 * OpenWeatherMap authenticates with an API key passed as the `appid` query
 * string parameter, so we use a `generic` authentication that injects the key
 * into every request's query string. The `test` block lets n8n verify the
 * credential the moment the user clicks "Save".
 */
export class WeatherApi implements ICredentialType {
	// Internal name: referenced from nodes via `credentials: [{ name: 'weatherApi' }]`.
	name = 'weatherApi';

	// Label shown in the n8n credential UI.
	displayName = 'Weather API';

	// Link shown next to the credential in the UI (optional but recommended).
	documentationUrl = 'https://openweathermap.org/appid';

	// The fields the user fills in when creating the credential.
	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your OpenWeatherMap API key (the "appid")',
		},
	];

	// Injects the API key into every authenticated request.
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			qs: {
				appid: '={{$credentials.apiKey}}',
			},
		},
	};

	// n8n runs this request to validate the credential.
	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.openweathermap.org',
			url: '/data/2.5/weather',
			qs: {
				q: 'London',
			},
		},
	};
}
