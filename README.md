# n8n Custom Node — Full Guide & Example (EN/TR)

A complete, hands-on guide to building, testing, and publishing **custom n8n nodes**
in Node.js/TypeScript — every detail, with working code — in **English** and
**Türkçe**, plus a **runnable example package**.

n8n için Node.js/TypeScript ile **custom node** geliştirme, test etme ve yayınlamaya
dair eksiksiz, uygulamalı bir rehber — her detay, çalışan kodla — **İngilizce** ve
**Türkçe**, artı **çalıştırılabilir bir örnek paket**.

---

## 📁 What's inside / İçerik

```
n8n-custom-nodes/
├── docs/
│   ├── en/   →  English guide (11 chapters)
│   └── tr/   →  Türkçe rehber (11 bölüm)
└── example-node/   →  runnable package: 2 nodes + 1 credential
                       (build ✓ lint ✓ verified)
```

The example package backs every code block in the docs, so anything you read is
copy-paste runnable. / Örnek paket, dokümandaki her kod bloğunu destekler; okuduğunuz
her şey kopyala-yapıştır çalışır.

---

## 🇬🇧 English guide

Start at the [overview](docs/en/00-overview.md), then follow in order:

1. [Overview](docs/en/00-overview.md) — what nodes are, declarative vs programmatic
2. [Requirements & setup](docs/en/01-requirements-and-setup.md)
3. [Project structure](docs/en/02-project-structure.md) — every file explained
4. [Declarative-style node](docs/en/03-declarative-style-node.md)
5. [Programmatic-style node](docs/en/04-programmatic-style-node.md)
6. [Node properties reference](docs/en/05-node-properties-reference.md) — every type
7. [Credentials & auth](docs/en/06-credentials-and-auth.md) — API key, Bearer, OAuth2
8. [Trigger & webhook nodes](docs/en/07-trigger-and-webhook-nodes.md)
9. [Testing locally](docs/en/08-testing-locally.md)
10. [Publishing a community node](docs/en/09-publishing-community-node.md)
11. [Best practices & troubleshooting](docs/en/10-best-practices-and-troubleshooting.md)

## 🇹🇷 Türkçe rehber

[Genel bakış](docs/tr/00-genel-bakis.md) ile başlayın, sonra sırayla ilerleyin:

1. [Genel bakış](docs/tr/00-genel-bakis.md) — node nedir, declarative vs programmatic
2. [Gereksinimler & kurulum](docs/tr/01-gereksinimler-ve-kurulum.md)
3. [Proje yapısı](docs/tr/02-proje-yapisi.md) — her dosya açıklanır
4. [Declarative-style node](docs/tr/03-declarative-style-node.md)
5. [Programmatic-style node](docs/tr/04-programmatic-style-node.md)
6. [Node properties referansı](docs/tr/05-node-properties-referansi.md) — her tip
7. [Credentials & auth](docs/tr/06-credentials-ve-auth.md) — API key, Bearer, OAuth2
8. [Trigger & webhook node'ları](docs/tr/07-trigger-ve-webhook-node.md)
9. [Lokal test](docs/tr/08-lokal-test.md)
10. [Community node yayınlama](docs/tr/09-community-node-yayinlama.md)
11. [En iyi pratikler & sorun giderme](docs/tr/10-en-iyi-pratikler-ve-sorun-giderme.md)

---

## 🚀 Quick start / Hızlı başlangıç

```bash
cd example-node
npm install
npm run build      # TS -> dist/ + icons
npm run lint       # n8n community-node rules
```

Then load it into a local n8n (see chapter 08) / Sonra lokal bir n8n'e yükleyin
(bkz. bölüm 08):

```bash
npm run build && npm link
mkdir -p ~/.n8n/custom && cd ~/.n8n/custom && npm init -y
npm link n8n-nodes-weather
n8n start          # http://localhost:5678
```

## 📦 The example package / Örnek paket

| File | Style | Purpose |
|------|-------|---------|
| [`nodes/WeatherApi/WeatherApi.node.ts`](example-node/nodes/WeatherApi/WeatherApi.node.ts) | Declarative | `routing`-based, no `execute()` |
| [`nodes/WeatherTool/WeatherTool.node.ts`](example-node/nodes/WeatherTool/WeatherTool.node.ts) | Programmatic | full `execute()` with error handling |
| [`credentials/WeatherApi.credentials.ts`](example-node/credentials/WeatherApi.credentials.ts) | — | API-key auth + credential test |

Both nodes call the [OpenWeatherMap](https://openweathermap.org/current) API. Get a
free key at https://home.openweathermap.org/api_keys.

## 📋 Requirements / Gereksinimler

- Node.js **20.15+** (22 LTS recommended) + npm
- Git
- An OpenWeatherMap API key (free) to run the example

## 📚 Official references / Resmî kaynaklar

- n8n creating-nodes docs: https://docs.n8n.io/integrations/creating-nodes/overview/
- Starter template: https://github.com/n8n-io/n8n-nodes-starter
- Creator portal (verification): https://creators.n8n.io/nodes

## License

MIT — the docs and example are free to use and adapt.
