import type { INodeType, INodeTypeDescription } from 'n8n-workflow';

/**
 * DECLARATIVE-style node.
 *
 * There is no `execute()` method here. Instead, every operation describes the
 * HTTP request it should make through a `routing` object. n8n's declarative
 * engine builds and sends the request, applies the credential, and returns the
 * response automatically. This is the recommended style for REST API
 * integrations because it removes a lot of boilerplate.
 */
export class WeatherApi implements INodeType {
	description: INodeTypeDescription = {
		// ─── Basic node details ──────────────────────────────────────────────
		displayName: 'Weather API',
		name: 'weatherApi',
		icon: 'file:weatherApi.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Get current weather data from OpenWeatherMap (declarative style)',
		defaults: {
			name: 'Weather API',
		},
		// Lets AI Agent nodes call this node as a tool.
		usableAsTool: true,
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'weatherApi',
				required: true,
			},
		],
		// Defaults merged into every request made by this node's routing blocks.
		requestDefaults: {
			baseURL: 'https://api.openweathermap.org',
			headers: {
				Accept: 'application/json',
			},
		},

		// ─── UI properties ──────────────────────────────────────────────────
		properties: [
			// Resource selector.
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Current Weather',
						value: 'currentWeather',
					},
				],
				default: 'currentWeather',
			},

			// Operation selector for the "Current Weather" resource.
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['currentWeather'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						action: 'Get current weather for a city',
						description: 'Get the current weather for a city',
						// The routing object IS the implementation for declarative nodes.
						routing: {
							request: {
								method: 'GET',
								url: '/data/2.5/weather',
							},
						},
					},
				],
				default: 'get',
			},

			// Required parameter: the city name. Its value is sent as the `q`
			// query string parameter via the field-level routing block.
			{
				displayName: 'City',
				name: 'city',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'Istanbul',
				description: 'City name, optionally with country code, e.g. "Istanbul,TR"',
				displayOptions: {
					show: {
						resource: ['currentWeather'],
						operation: ['get'],
					},
				},
				routing: {
					request: {
						qs: {
							q: '={{$value}}',
						},
					},
				},
			},

			// Optional parameters grouped under an "Additional Fields" collection.
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['currentWeather'],
						operation: ['get'],
					},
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
						routing: {
							request: {
								qs: {
									units: '={{$value}}',
								},
							},
						},
					},
					{
						displayName: 'Language',
						name: 'lang',
						type: 'string',
						default: 'en',
						description: 'Two-letter language code for the weather description, e.g. "tr"',
						routing: {
							request: {
								qs: {
									lang: '={{$value}}',
								},
							},
						},
					},
				],
			},
		],
	};
}
