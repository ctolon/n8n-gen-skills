# 10 — En İyi Pratikler & Sorun Giderme

## Tasarım & UX

- **n8n kurallarını taklit edin.** resource → operation → fields desenini kullanın.
  İsteğe bağlı alanları bir **Additional Fields** `collection`'ı altında gruplayın.
  Kullanıcılar bu düzeni yerleşik node'lardan zaten biliyor.
- **Tutarlı isimlendirin.** `displayName` Başlık Düzeninde; `name` camelCase; paket
  `n8n-nodes-...`; sınıf PascalCase.
- **Her parametreye yardımcı `description`/`hint` yazın.** Kurulum gereksinimleri için
  bir `notice` alanı ekleyin.
- **İyi `default`'lar belirleyin** ve gerçekten zorunlu alanları `required: true`
  işaretleyin.
- **`resource`/`operation` seçicilerinde `noDataExpression: true` kullanın.**
- **`execute()` mantığına gerçekten ihtiyacınız olmadıkça declarative tercih edin.**

## Veri yönetimi

- Programmatic node'larda **daima `getInputData()` üzerinde döngü kurun** — sadece
  ilkini değil, her item'ı işleyin.
- **Item bağlantısını koruyun.** Çıktıyı
  `constructExecutionMetaData(returnJsonArray(data), { itemData: { item: i } })` ile
  sarın ki n8n output satırlarını input satırlarına eşleyebilsin. Bu, downstream
  ifadeleri ve "pin/edit" UX'ini besler.
- **Item başına parametreleri item index'iyle okuyun:**
  `this.getNodeParameter('city', i)`. Index `0` yalnızca tüm item'lar için aynı olan
  değerler için uygundur (ör. `resource`/`operation`).
- **API izin verdiğinde işlemleri idempotent yapın** (yeniden çalıştırma olasıysa kör
  `POST` yerine upsert / `PUT` kullanın).

## Hatalar

- Yapılandırma/input problemleri için
  **`NodeOperationError(this.getNode(), msg, { itemIndex })`** fırlatın.
- Upstream API başarısızlıkları için
  **`NodeApiError(this.getNode(), error, { itemIndex })`** fırlatın — HTTP hatasını
  kullanıcı için biçimlendirir.
- **`this.continueOnFail()`'e uyun**: fırlatmak yerine doğru `itemData` ile bir
  `{ json: { error } }` item'ı ekleyin ki workflow'lar devam edebilsin.
- Eyleme dönük mesajlar verin ("Geçersiz API anahtarı", "Request failed with 401"'den
  iyidir).

## Pagination & rate limit

- Declarative node'larda `routing.operations.pagination` kullanın.
- Programmatic node'larda imleç/sonraki-sayfa token'ı tükenene kadar döngü kurun,
  `returnData`'ya ekleyerek.
- `Retry-After` / 429 yanıtlarına saygı gösterin; API'yi dövmek yerine geri çekilin.

## Sürümleme

- Bir node'un davranışını değiştirdiğinizde `description.version`'ı yükseltin.
- Sürüme özgü alanları `displayOptions: { show: { '@version': [2] } }` ile sınırlayın.
- Büyük yeniden yazımlar için sürümlenmiş node desenini kullanın
  (`INodeVersionedType` / `NodeVersionedType`); böylece eski workflow'lar v1'de
  çalışmaya devam ederken yenileri v2'yi alır.

## Güvenlik

- Gizlileri `typeOptions: { password: true }` ile maskeleyin.
- Credential değerlerini asla loglamayın ve output JSON'a yansıtmayın.
- URL veya query'nin parçası olan kullanıcı girdisini doğrulayın ve temizleyin.
- Çalışma anı bağımlılıklarını minimumda tutun — az bağımlılık daha hızlı, daha
  güvenli ve doğrulamayı geçmeye daha yatkın demektir.

## Yayın öncesi kalite kapıları

```bash
npm run build    # TypeScript hatası yok
npm run lint     # eslint-plugin-n8n-nodes-base temiz
```

Sonra [08 — Lokal test](08-lokal-test.md)'teki manuel test kontrol listesini çalıştırın.

## Sorun giderme hızlı referans

| Belirti | Olası neden / çözüm |
|---------|---------------------|
| Node n8n'de görünmüyor | `n8n` anahtarı yolları yanlış, ya da paket yeniden build edilmemiş / `~/.n8n/custom`'a bağlanmamış. |
| `Could not find node type` | `package.json` `n8n.nodes`'taki derlenmiş `.js` yolu uyuşmuyor. |
| İkon eksik | SVG `dist/`'e kopyalanmamış (`gulp build:icons` çalıştırın), ya da `icon: 'file:...'` dosya adı uyuşmuyor. |
| Credential testi başarısız | Yanlış `baseURL`/`url`, ya da gizli `authenticate` tarafından enjekte edilmiyor. |
| Credential çalışma anında uygulanmıyor | Programmatic node `httpRequestWithAuthentication` yerine `httpRequest` kullanmış, ya da yanlış credential `name`. |
| Expression çözülmüyor | Parametreyi doğru item index'iyle okuyun; `noDataExpression`'ın engellemediğini kontrol edin. |
| Output item'ları bağlı değil | Eksik `constructExecutionMetaData` / `pairedItem`. |
| Lint hataları yayını engelliyor | `npm run lintfix` çalıştırın; bilinen credential `documentationUrl` kural çakışması için bkz. [06 — Credentials](06-credentials-ve-auth.md). |
| Değişiklikler yansımıyor | Yeniden build edip n8n'i başlatın (bölüm 08 Yöntem B/C hot reload yapmaz). |
| TS uyarısı: `moduleResolution=node10` | TS 5.x altında zararsız; ya da `moduleResolution: "node16"`/`"bundler"` ayarlayın. |

## Kaynaklar

- Node oluşturma genel bakış — https://docs.n8n.io/integrations/creating-nodes/overview/
- Declarative tutorial — https://docs.n8n.io/integrations/creating-nodes/build/declarative-style-node/
- Programmatic tutorial — https://docs.n8n.io/integrations/creating-nodes/build/programmatic-style-node/
- Node temel dosya referansı — https://docs.n8n.io/integrations/creating-nodes/build/reference/
- Community node gönderimi — https://docs.n8n.io/integrations/creating-nodes/deploy/submit-community-nodes/
- Starter şablonu — https://github.com/n8n-io/n8n-nodes-starter
- Creator portalı (doğrulama) — https://creators.n8n.io/nodes
- `n8n-workflow` tipleri — https://github.com/n8n-io/n8n/tree/master/packages/workflow

İngilizce rehberin Türkçe karşılığının sonuna geldiniz. İngilizce sürüm
[`../en`](../en) içindedir. Çalıştırılabilir paket
[`../../example-node`](../../example-node) içindedir.
