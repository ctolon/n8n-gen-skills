# 09 — Community Node Yayınlama

Node'unuz lokalde çalıştığında, paketi **npm**'e yayınlayın ki herkes onu bir
community node olarak kurabilsin; isteğe bağlı olarak da n8n'in uygulama içi node
aramasında görünmesi için **doğrulama (verification)**'ya gönderin.

## Ön kontrol gereksinimleri

`package.json`'ınız community-node kurallarını karşılamalı:

- **`name`** `n8n-nodes-` ile başlar (ör. `n8n-nodes-weather`).
- **`keywords`** içinde `n8n-community-node-package` var.
- **`n8n`** anahtarı derlenmiş `dist/...js` node ve credential dosyalarını listeler.
- **`files`** içinde `"dist"` var ki yalnızca build çıktısı yayınlansın.
- Gerçek bir **`license`** (genelde MIT), **`author`** ve **`repository`**.
- Credential'ları, işlemleri ve parametreleri belgeleyen yardımcı bir **`README.md`**.
- **`npm run lint` geçer** (community kural setiyle, hatasız).

İyi bir kapı bir `prepublishOnly` scriptidir:

```json
"scripts": {
  "prepublishOnly": "npm run build && npm run lint"
}
```

## npm'e yayınlama — manuel

```bash
# 1. npm'e giriş yapın (bir kez)
npm login

# 2. Build ve lint'in geçtiğinden emin olun
npm run build
npm run lint

# 3. Sürümü yükseltin (semver)
npm version patch      # veya minor / major

# 4. Yayınlayın (önce prepublishOnly çalışır)
npm publish --access public
```

Bir dakika sonra paket kurulabilir ve
`https://www.npmjs.com/package/n8n-nodes-weather` adresinde keşfedilebilir olur.

## Yayınlama — otomatik (starter `npm run release`)

Resmî starter bir release akışı kurar. `npm run release` tipik olarak:

1. Sürümü yükseltir ve changelog'u günceller.
2. Commit, tag ve push yapar.
3. Bir **GitHub Actions** workflow'u sonra npm'e yayınlar.

**Bir kerelik kurulum:** GitHub Actions workflow'unuzu npmjs.com'da **trusted
publisher** (OIDC) olarak yapılandırın. Böylece CI, npm token'ını secret olarak
saklamadan yayınlar.

```bash
npm run release
```

Kısaca semantic versioning:

- **patch** (`0.1.0 → 0.1.1`) — hata düzeltmeleri, davranış değişmez.
- **minor** (`0.1.0 → 0.2.0`) — geriye dönük uyumlu yeni özellikler.
- **major** (`0.1.0 → 1.0.0`) — kırıcı (breaking) değişiklikler.

## Yayınlanan node'unuzu n8n'e kurma

Son kullanıcıların iki yolu var:

**A. Uygulama içi (GUI):** Settings ▸ **Community Nodes** ▸ *Install* ▸
`n8n-nodes-weather` girin. (Örnek sahibi community node'ları etkinleştirmeli; n8n
Cloud'da yalnızca *verified* node'lar kurulabilir.)

**B. Manuel / self-hosted:**

```bash
cd ~/.n8n/nodes        # yoksa oluşturun
npm install n8n-nodes-weather
# n8n'i yeniden başlatın
```

## Node'unuzu doğrulatma (verification)

Verified node'lar n8n tarafından incelenir; n8n Cloud'da kurulabilir ve uygulama içi
aramada görünür. Göndermek için:

1. Paketin [gönderim yönergelerini](https://docs.n8n.io/integrations/creating-nodes/deploy/submit-community-nodes/)
   karşıladığından emin olun (lint temiz, iyi dokümantasyon, gereksiz çalışma anı
   bağımlılığı yok, makul hata yönetimi).
2. **n8n Creator portalı** üzerinden gönderin: https://creators.n8n.io/nodes
3. İnceleme geri bildirimini ele alın ve gerektiğinde yeniden yayınlayın.

Sık görülen doğrulama engelleri:

- `eslint-plugin-n8n-nodes-base`'den lint hataları.
- Gömülü ağır/gereksiz çalışma anı bağımlılıkları.
- Eksik credential `test`, eksik ikon ya da zayıf README.
- Kötü hata yönetimi (`NodeApiError`/`NodeOperationError` kullanmamak,
  `continueOnFail`'i yok saymak).

## Bakım

- Sürümleri etiketleyin ve bir changelog tutun.
- n8n kırıcı değişikliklerini takip edin; node `version`'ınızı yükseltin ve davranışı
  değiştirdiğinizde sürümlenmiş description kullanın
  (bkz. [10 — En iyi pratikler](10-en-iyi-pratikler-ve-sorun-giderme.md)).
- Reponuzdaki issue'lara yanıt verin.

Sonraki: en iyi pratikler & sorun giderme →
[10 — En iyi pratikler](10-en-iyi-pratikler-ve-sorun-giderme.md).
