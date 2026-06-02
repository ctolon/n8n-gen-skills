import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

/**
 * PROGRAMMATIC-style node.
 *
 * This node does exactly what the declarative WeatherApi node does, but with a
 * full `execute()` method so you can see how to handle input items, build a
 * request by hand, apply the credential, transform the response, and handle
 * errors. Reach for this style when you need logic the declarative routing
 * engine cannot express (pagination loops, branching, response reshaping...).
 */
export class WeatherTool implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Weather Tool',
		name: 'weatherTool',
		icon: 'file:weatherTool.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Get current weather data from OpenWeatherMap (programmatic style)',
		defaults: {
			name: 'Weather Tool',
		},
		usableAsTool: true,
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'weatherApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [{ name: 'Current Weather', value: 'currentWeather' }],
				default: 'currentWeather',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: { resource: ['currentWeather'] },
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						action: 'Get current weather for a city',
						description: 'Get the current weather for a city',
					},
				],
				default: 'get',
			},
			{
				displayName: 'City',
				name: 'city',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'Istanbul',
				description: 'City name, optionally with country code, e.g. "Istanbul,TR"',
				displayOptions: {
					show: { resource: ['currentWeather'], operation: ['get'] },
				},
			},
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
				displayOptions: {
					show: { resource: ['currentWeather'], operation: ['get'] },
				},
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		// All items coming from the previous node.
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		// Resource/operation are the same for every item, so read them once.
		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;

		// Process every incoming item so the node works on a list, not just one row.
		for (let i = 0; i < items.length; i++) {
			try {
				if (resource !== 'currentWeather' || operation !== 'get') {
					throw new NodeOperationError(
						this.getNode(),
						`The operation "${operation}" on resource "${resource}" is not supported`,
						{ itemIndex: i },
					);
				}

				// Read per-item parameters (index `i` resolves expressions per row).
				const city = this.getNodeParameter('city', i) as string;
				const units = this.getNodeParameter('units', i) as string;

				const options: IHttpRequestOptions = {
					method: 'GET',
					baseURL: 'https://api.openweathermap.org',
					url: '/data/2.5/weather',
					qs: { q: city, units },
					json: true,
				};

				// `httpRequestWithAuthentication` applies the `weatherApi` credential
				// (here: the `appid` query string parameter) for us.
				const responseData = (await this.helpers.httpRequestWithAuthentication.call(
					this,
					'weatherApi',
					options,
				)) as IDataObject;

				// constructExecutionMetaData keeps n8n's item linking intact, so the
				// output row stays connected to the input row at index `i`.
				const executionData = this.helpers.constructExecutionMetaData(
					this.helpers.returnJsonArray(responseData),
					{ itemData: { item: i } },
				);
				returnData.push(...executionData);
			} catch (error) {
				// Respect the node's "Continue On Fail" setting instead of aborting
				// the whole workflow on a single bad item.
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

		return [returnData];
	}
}
