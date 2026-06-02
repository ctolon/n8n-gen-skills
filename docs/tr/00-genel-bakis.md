# 00 — Genel Bakış: n8n'de Custom Node'lar

> **Bu rehberin amacı:** sizi sıfırdan, yayınlanmış bir n8n custom node'una kadar
> götürmek; her detay ve çalışan kod örneğiyle. Eşlik eden çalıştırılabilir paket
> [`../../example-node`](../../example-node) içindedir.

## n8n node'u nedir?

n8n bir iş akışı (workflow) otomasyon aracıdır. Bir **workflow**, node'lardan oluşan
bir grafiktir; veri bir node'dan diğerine akar. Her node bir **item** listesi (JSON
nesneleri) alır, bir şey yapar ve yeni bir item listesi çıkarır.

Bir **custom node** (aynı zamanda *community node* denir), kendi yazıp n8n'e
yüklediğiniz bir node'dur — genellikle n8n'in hazır desteklemediği bir API'yi entegre
etmek veya özel mantık eklemek için.

## Temel sözlük

| Terim | Anlamı |
|-------|--------|
| **Item** | Node'lar arasında taşınan tek bir veri birimi. Şekli: `{ json: {...}, binary?: {...} }`. |
| **Resource (Kaynak)** | Bir API'nin sunduğu üst düzey "şey" (ör. *Contact*, *Current Weather*). |
| **Operation (İşlem)** | Bir kaynak üzerindeki eylem (ör. *Get*, *Create*, *Delete*). |
| **Parameter / Property** | Kullanıcının node üzerinde doldurduğu alan (`properties` dizisinde tanımlanır). |
| **Credential (Kimlik bilgisi)** | Yeniden kullanılabilir, şifreli kimlik doğrulama verisi (API key, OAuth token...). |
| **Expression (İfade)** | Çalışma anında değerlendirilen `={{ ... }}` parçası, ör. `={{$json.email}}`. |
| **Routing** | Bir işlemin yaptığı HTTP isteğinin declarative (bildirimsel) tanımı. |
| **Trigger (Tetikleyici)** | Bir workflow'u *başlatan* node (zamanlama, webhook veya polling ile). |

## İki node yazma stili

n8n bir node yazmak için iki yol sunar. **Her node için birini seçersiniz.**

| | Declarative | Programmatic |
|---|-------------|--------------|
| **Nasıl çalışır** | Her isteği `routing` objesinde veri olarak tanımlarsınız. n8n gönderir. | `async execute()` metodu yazıp isteği kendiniz yaparsınız. |
| **Boilerplate (tekrar kod)** | Az | Daha fazla |
| **En uygun olduğu yer** | Öngörülebilir istekleri olan REST/HTTP API'ler | Karmaşık mantık, pagination döngüleri, yanıt dönüştürme, HTTP dışı işler |
| **Anahtar alanlar** | `requestDefaults`, `properties[].routing` | `execute()`, `this.helpers.httpRequest*` |
| **n8n önerisi** | Uyduğunda **tercih edilen** | Declarative yetmediğinde kullanın |
| **Bu repodaki örnek** | [`WeatherApi.node.ts`](../../example-node/nodes/WeatherApi/WeatherApi.node.ts) | [`WeatherTool.node.ts`](../../example-node/nodes/WeatherTool/WeatherTool.node.ts) |

Bir de **role (görev)** göre, stilden bağımsız üçüncü bir sınıflandırma var:

- **Action node'ları** — workflow'da sıra geldiğinde bir şey yapar (yukarıdaki iki stil).
- **Trigger node'ları** — workflow'u başlatır. Alt tipler: *Polling* (`poll()`),
  *Webhook* (`webhook()`) ve yerleşik *Schedule/Manual*. Bkz.
  [`07-trigger-ve-webhook-node.md`](07-trigger-ve-webhook-node.md).

## Custom node n8n'e nasıl ulaşır

```
TypeScript kaynağınız        Derlenmiş JS                 n8n çalışma anı
nodes/Foo/Foo.node.ts   ──▶  dist/nodes/Foo/Foo.node.js  ──▶  package.json'daki
credentials/Bar...ts    ──▶  dist/credentials/Bar...js        `n8n` anahtarı ile yüklenir
```

1. `.node.ts` ve `.credentials.ts` dosyalarını yazarsınız.
2. `npm run build` bunları `dist/`'e derler ve ikonları kopyalar.
3. `package.json`'daki `n8n` anahtarı derlenmiş dosya yollarını listeler.
4. n8n bunları yükler — lokalde `~/.n8n/custom` veya `npm run dev` ile, ya da paketi
   npm'e yayınlayıp kurduktan sonra global olarak.

## Önerilen öğrenme yolu

1. **[01 — Gereksinimler & kurulum](01-gereksinimler-ve-kurulum.md)** — araçları kur, proje oluştur.
2. **[02 — Proje yapısı](02-proje-yapisi.md)** — her dosya ne işe yarar.
3. **[03 — Declarative node](03-declarative-style-node.md)** — low-code node'u inşa et.
4. **[04 — Programmatic node](04-programmatic-style-node.md)** — `execute()` node'unu inşa et.
5. **[05 — Properties referansı](05-node-properties-referansi.md)** — her alan ve tip.
6. **[06 — Credentials & auth](06-credentials-ve-auth.md)** — API key, Bearer, OAuth2.
7. **[07 — Trigger & webhook](07-trigger-ve-webhook-node.md)** — workflow başlat.
8. **[08 — Lokal test](08-lokal-test.md)** — node'unu gerçek n8n'de çalıştır.
9. **[09 — Yayınlama](09-community-node-yayinlama.md)** — npm'e gönder.
10. **[10 — En iyi pratikler & sorun giderme](10-en-iyi-pratikler-ve-sorun-giderme.md)**.

## Resmî kaynaklar

- n8n docs — node oluşturma: https://docs.n8n.io/integrations/creating-nodes/overview/
- Starter şablonu: https://github.com/n8n-io/n8n-nodes-starter
- `n8n-workflow` tipleri (uyguladığınız arayüzler): https://github.com/n8n-io/n8n/tree/master/packages/workflow
