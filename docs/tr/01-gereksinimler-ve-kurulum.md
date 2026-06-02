# 01 — Gereksinimler & Kurulum

## Bilgi ön koşulları

- **JavaScript / TypeScript** — node'lar TypeScript ile yazılır. Uzman olmanıza gerek
  yok ama tipler, `import` ve `async/await` ile rahat olmalısınız.
- **REST API'ler** — metodlar (GET/POST/PUT/DELETE), query string, header, JSON body.
- **Git** — starter'ı klonlamak ve paketinizi yayınlamak için.
- **n8n expression'ları** — `={{ ... }}` sözdizimi (kısa; ilerledikçe anlatılıyor).

## Yazılım gereksinimleri

| Araç | Sürüm | Notlar |
|------|-------|--------|
| **Node.js** | **20.15+**, **22 LTS önerilir** | Sürüm değiştirebilmek için [nvm](https://github.com/nvm-sh/nvm) ile kurun. |
| **npm** | Node.js ile gelir | `pnpm`/`yarn` da çalışır; örnekler npm kullanır. |
| **Git** | güncel herhangi bir sürüm | |
| **n8n** | en son | Sadece lokal test için; `npm run dev` sizin için başlatabilir. |

Sürümlerinizi kontrol edin:

```bash
node --version   # v22.x.x
npm --version
git --version
```

### nvm ile Node.js kurulumu (Linux/macOS/WSL)

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
# terminali yeniden başlatın, sonra:
nvm install 22
nvm use 22
```

## Proje oluşturmanın iki yolu

### Seçenek A — resmî starter şablonu (önerilen)

[`n8n-nodes-starter`](https://github.com/n8n-io/n8n-nodes-starter) reposu size
TypeScript config, linting, build scriptleri, ikon yönetimi ve örnek node'lar verir.

1. GitHub'da **Use this template ▸ Create a new repository**'ye tıklayın (veya klonlayın).
2. Yeni reponuzu klonlayıp bağımlılıkları kurun:

   ```bash
   git clone https://github.com/<org>/<repo>.git
   cd <repo>
   npm install
   ```

3. Starter örnek node'lar içerir (ör. `nodes/Example`, `nodes/GithubIssues`).
   İnceleyin, sonra ihtiyacınız olmayanları silin.
4. `package.json`'ı düzenleyin: `name` (**`n8n-nodes-` ile başlamalı**), `description`,
   `author`, `repository`'yi ayarlayın ve node/credential yollarınızı `n8n` anahtarı
   altında kaydedin.

> Modern starter **`@n8n/node-cli`** dev bağımlılığını kullanır; bu size `npm run dev`
> verir (watch modunda derler **ve** n8n'i http://localhost:5678'de hot reload ile
> başlatır). Bkz. [08 — Lokal test](08-lokal-test.md).

### Seçenek B — bu repodaki örnek

[`../../example-node`](../../example-node) klasik `tsc + gulp` araç zinciriyle
hazırlanmış, eksiksiz minimal bir pakettir (şeffaf ve takip etmesi kolay). Referans
ya da başlangıç noktası olarak kullanın:

```bash
cd example-node
npm install
npm run build
```

## İsimlendirme kuralları (önemli — linter bunları zorunlu kılar)

| Şey | Kural | Örnek |
|-----|-------|-------|
| npm paket adı | `n8n-nodes-` ile başlar | `n8n-nodes-weather` |
| Paket keyword'ü (community node için) | `n8n-community-node-package` içerir | `package.json` `keywords` içinde |
| Node sınıfı / dosyası | PascalCase, `.node.ts` ile biter | `WeatherApi.node.ts` |
| Node `name` (dahili) | camelCase | `weatherApi` |
| Node `displayName` | Başlık Düzeni, insan dostu | `Weather API` |
| Credential sınıfı / dosyası | PascalCase, `.credentials.ts` ile biter | `WeatherApi.credentials.ts` |
| İkon | SVG tercih edilir, lowerCamel dosya adı | `weatherApi.svg` |

## Proje klasör iskeleti

```
n8n-nodes-weather/
├── package.json          # metadata + kritik `n8n` anahtarı
├── tsconfig.json
├── gulpfile.js           # ikonları dist/'e kopyalar (klasik araç zinciri)
├── .eslintrc.js
├── index.js
├── credentials/
│   └── WeatherApi.credentials.ts
└── nodes/
    └── WeatherApi/
        ├── WeatherApi.node.ts
        ├── WeatherApi.node.json   # "codex" metadata
        └── weatherApi.svg
```

Sonraki bölüm, [02 — Proje yapısı](02-proje-yapisi.md), bu dosyaların her birini
detaylıca anlatır.
