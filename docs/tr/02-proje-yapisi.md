# 02 — Proje Yapısı (dosya dosya)

Bu bölüm bir community-node paketindeki her dosyayı açıklar. Hepsinin gerçek, çalışan
hâli [`../../example-node`](../../example-node) içindedir.

## `package.json` — manifest

En önemli iki kısım: standart npm metadata'sı ve n8n'e hangi derlenmiş dosyaları
yükleyeceğini söyleyen **`n8n` anahtarı**.

```json
{
  "name": "n8n-nodes-weather",
  "version": "0.1.0",
  "description": "OpenWeatherMap'ten güncel hava durumu al.",
  "keywords": ["n8n-community-node-package", "n8n", "weather"],
  "license": "MIT",
  "author": { "name": "Adınız", "email": "siz@example.com" },
  "repository": { "type": "git", "url": "git+https://github.com/org/n8n-nodes-weather.git" },
  "main": "index.js",
  "scripts": {
    "build": "rimraf dist && tsc && gulp build:icons",
    "dev": "tsc --watch",
    "lint": "eslint nodes credentials package.json",
    "lintfix": "eslint nodes credentials package.json --fix",
    "prepublishOnly": "npm run build && npm run lint"
  },
  "files": ["dist"],
  "n8n": {
    "n8nNodesApiVersion": 1,
    "credentials": ["dist/credentials/WeatherApi.credentials.js"],
    "nodes": [
      "dist/nodes/WeatherApi/WeatherApi.node.js",
      "dist/nodes/WeatherTool/WeatherTool.node.js"
    ]
  },
  "peerDependencies": { "n8n-workflow": "*" }
}
```

Önemli noktalar:

- **`name`** `n8n-nodes-` ile başlamalı.
- **`keywords`** içinde `n8n-community-node-package` olmalı; paketinizin community node
  olarak keşfedilebilmesi ve doğrulamaya uygun olması için.
- **`n8n.nodes` / `n8n.credentials`** `dist/` içindeki **derlenmiş `.js`** dosyalarını
  gösterir, `.ts` kaynağını değil.
- **`files: ["dist"]`** npm'e yalnızca build çıktısının yayınlanmasını sağlar.
- **`peerDependencies.n8n-workflow`** — node'unuz bu paketteki arayüzleri uygular; n8n
  bunu çalışma anında sağlar, bu yüzden sıkı bağımlılık yerine peer/dev bağımlılık
  tutun.

## `tsconfig.json` — TypeScript derleyici ayarı

`nodes/` ve `credentials/` içindeki `.ts`'i `dist/`'te CommonJS'e derler. Önemli
seçenekler: `strict: true`, `target: es2019`, `outDir: ./dist/` ve codex dosyalarının
da çıktıya alınması için `nodes/**/*.json`'ın dahil edilmesi. Çalışan kopya:
[`../../example-node/tsconfig.json`](../../example-node/tsconfig.json).

## `gulpfile.js` — ikon kopyalama (klasik araç zinciri)

`tsc` sadece TypeScript'i derler; `.svg`/`.png`'yi yok sayar. `build:icons` gulp
görevi ikonları `dist/`'e kopyalar:

```js
const { task, src, dest } = require('gulp');
const path = require('path');

task('build:icons', () => {
  src(path.resolve('nodes', '**', '*.{png,svg}'), { encoding: false })
    .pipe(dest(path.resolve('dist', 'nodes')));
  return src(path.resolve('credentials', '**', '*.{png,svg}'), { encoding: false })
    .pipe(dest(path.resolve('dist', 'credentials')));
});
```

> `@n8n/node-cli` araç zincirini (`n8n-node build`) kullanırsanız ikon kopyalama sizin
> için yapılır ve gulpfile'a gerek kalmaz.

## Node temel dosyaları

Her node `nodes/` altında kendi klasöründe bulunur ve en fazla üç dosyası vardır:

```
nodes/WeatherApi/
├── WeatherApi.node.ts     # uygulama (zorunlu)
├── WeatherApi.node.json   # "codex" metadata (önerilir)
└── weatherApi.svg         # ikon (önerilir)
```

### `*.node.ts` — uygulama

`INodeType`'ı uygulayan, bir `description: INodeTypeDescription` objesi sunan ve
(programmatic node'lar için) bir `async execute()` metodu olan bir sınıf. Minimal
şekli:

```typescript
import type { INodeType, INodeTypeDescription } from 'n8n-workflow';

export class WeatherApi implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Weather API',
    name: 'weatherApi',
    icon: 'file:weatherApi.svg',
    group: ['transform'],
    version: 1,
    description: 'Güncel hava durumu verisi al',
    defaults: { name: 'Weather API' },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [{ name: 'weatherApi', required: true }],
    properties: [ /* ... */ ],
  };
}
```

> **`inputs`/`outputs` — iki geçerli biçim.** Hem `['main']` (string) hem
> `[NodeConnectionType.Main]` (enum, `n8n-workflow`'dan import) görürsünüz. İkisi de
> aynı şeye derlenir, ancak community-node ESLint eklentisi
> (`eslint-plugin-n8n-nodes-base`) normal node'lar için **`['main']` string biçimini
> tercih eder**; örnek paket de bunu kullanır.

`description` alanlarının tamamı [05 — Properties referansı](05-node-properties-referansi.md)'nda.
İki stil adım adım [03](03-declarative-style-node.md) ve [04](04-programmatic-style-node.md)'te inşa edilir.

### `*.node.json` — codex metadata

n8n arayüzünde / node kataloğunda gösterilen kategorilendirme ve dokümantasyon
bağlantıları:

```json
{
  "node": "n8n-nodes-base.weatherApi",
  "nodeVersion": "1.0",
  "codexVersion": "1.0",
  "categories": ["Miscellaneous"],
  "resources": {
    "credentialDocumentation": [{ "url": "https://openweathermap.org/appid" }],
    "primaryDocumentation": [{ "url": "https://openweathermap.org/current" }]
  }
}
```

### İkon

- **SVG kesinlikle tercih edilir** (net ölçeklenir); PNG (60×60) yedek seçenektir.
- Node'dan `icon: 'file:weatherApi.svg'` ile referans verin (`file:` öneki n8n'e
  bunun paketlenmiş bir dosya olduğunu söyler).
- `description.icon`'daki dosya adı, node klasöründe gönderilen dosyayla eşleşmeli.

## Credential dosyaları

```
credentials/
└── WeatherApi.credentials.ts
```

`ICredentialType`'ı uygulayan bir sınıf. Tam anlatım:
[06 — Credentials & auth](06-credentials-ve-auth.md). İskelet:

```typescript
import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class WeatherApi implements ICredentialType {
  name = 'weatherApi';            // node'lar bunu referans alır
  displayName = 'Weather API';
  properties: INodeProperties[] = [
    { displayName: 'API Key', name: 'apiKey', type: 'string',
      typeOptions: { password: true }, default: '' },
  ];
}
```

## `index.js`

n8n her şeyi `package.json`'daki `n8n` anahtarı üzerinden yükler, bu yüzden
`index.js`'in yalnızca var olması yeterli (npm `main`'idir). Boş tutun:
`module.exports = {};`.

## Build çıktısı (`dist/`)

`npm run build` sonrası kaynağınızın derlenmiş JS + ikon olarak bir aynasını
alırsınız:

```
dist/
├── credentials/WeatherApi.credentials.js
└── nodes/
    ├── WeatherApi/WeatherApi.node.js + .node.json + weatherApi.svg
    └── WeatherTool/WeatherTool.node.js + ...
```

Bunlar tam olarak `package.json`'ın `n8n` anahtarında listelenen yollardır. Sonraki:
[03 — Declarative node inşa et](03-declarative-style-node.md).
