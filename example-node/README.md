# n8n-nodes-weather (example community node package)

A complete, runnable example package that ships **two** custom n8n nodes built
against the [OpenWeatherMap](https://openweathermap.org/current) API:

| Node | Style | What it shows |
|------|-------|---------------|
| **Weather API** | Declarative (`routing`) | The low-code way: no `execute()`, requests described as data. |
| **Weather Tool** | Programmatic (`execute()`) | The full-control way: input loop, manual request, error handling. |

Both share one credential type, **Weather API** (`credentials/WeatherApi.credentials.ts`),
which authenticates with an OpenWeatherMap API key (the `appid` query parameter).

> This package backs the tutorials in [`../docs/en`](../docs/en) (English) and
> [`../docs/tr`](../docs/tr) (Türkçe). Every code block in those docs comes from
> the files here.

## Prerequisites

- Node.js **20.15+** (22+ recommended) and npm
- A free OpenWeatherMap API key — https://home.openweathermap.org/api_keys

## Install & build

```bash
npm install
npm run build      # compiles TS -> dist/ and copies the SVG icons
npm run lint       # n8n community-node lint rules
```

## Try it inside n8n locally

The quickest path is the "custom" folder n8n auto-loads:

```bash
npm run build
# link this package into n8n's custom extensions folder
mkdir -p ~/.n8n/custom
cd ~/.n8n/custom && npm init -y    # only the first time
npm link n8n-nodes-weather         # after `npm link` in this project
n8n start
```

Then open http://localhost:5678, create a **Weather API** credential with your
OpenWeatherMap key, add the **Weather API** or **Weather Tool** node, set a city
(e.g. `Istanbul,TR`) and execute.

See [`../docs/en/08-testing-locally.md`](../docs/en/08-testing-locally.md) for the
`npm link` details, the `@n8n/node-cli` `npm run dev` alternative, and Docker.

## Project layout

```
example-node/
├── package.json                 # the `n8n` key registers nodes + credentials
├── tsconfig.json
├── gulpfile.js                  # copies icons into dist/
├── .eslintrc.js
├── index.js
├── credentials/
│   └── WeatherApi.credentials.ts
└── nodes/
    ├── WeatherApi/              # declarative
    │   ├── WeatherApi.node.ts
    │   ├── WeatherApi.node.json
    │   └── weatherApi.svg
    └── WeatherTool/             # programmatic
        ├── WeatherTool.node.ts
        ├── WeatherTool.node.json
        └── weatherTool.svg
```

## License

MIT
