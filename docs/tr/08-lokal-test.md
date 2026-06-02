# 08 — Node'unuzu Lokal Test Etme

Node'unuzu çalışan bir n8n'e yüklemenin üç yolu var. Kurulumunuza uyanı kullanın;
projeniz `@n8n/node-cli` kullanıyorsa `npm run dev` yolu en akıcısıdır.

## Yöntem A — `npm run dev` (modern starter / `@n8n/node-cli`)

`package.json`'ınızda `@n8n/node-cli` destekli bir `dev` scripti varsa
(`n8n-node dev`), tek komut watch modunda derler **ve** n8n'i hot reload ile başlatır:

```bash
npm run dev
```

**http://localhost:5678**'i açın. Bir `.ts` dosyasını düzenleyin, n8n node'unuzu
otomatik yeniden yükler. Günlük çalışma için önerilen döngü budur.

> Bu repodaki örnek paket klasik `tsc + gulp` araç zincirini kullanır; orada
> `npm run dev` yalnızca `tsc --watch` çalıştırır. Tam başlatılmış bir n8n için ya
> `@n8n/node-cli`'a geçin ya da aşağıdaki Yöntem B'yi kullanın.

## Yöntem B — `~/.n8n/custom` klasörü + `npm link`

n8n, `~/.n8n/custom` içinde bulduğu her paketi otomatik yükler. Derlenmiş paketinizi
oraya bağlayın:

```bash
# 1. Paketinizi build edin
cd /yol/n8n-nodes-weather
npm run build

# 2. Global olarak bağlanabilir paket olarak kaydedin
npm link

# 3. custom klasörünü oluşturup (ilk kez) paketinizi içine bağlayın
mkdir -p ~/.n8n/custom
cd ~/.n8n/custom
npm init -y            # yalnızca ilk kez
npm link n8n-nodes-weather

# 4. n8n'i başlatın
n8n start
# (veya: npx n8n)
```

**http://localhost:5678**'i açın, node'unuzu arayın ve test edin. Kod değişikliği
sonrası `npm run build`'i tekrar çalıştırın; değişiklikleri almak için n8n'i yeniden
başlatın.

> n8n global kurulu değil mi? `npm install -g n8n` (Node 20.15+/22 gerekir).

## Yöntem C — Docker

Derlenmiş node'unuzu `~/.n8n/custom`'a gömen özel bir imaj oluşturun:

```dockerfile
# Dockerfile
FROM n8nio/n8n:latest

USER root
# derlenmiş paketi n8n'in custom uzantı klasörüne kopyala
COPY ./dist /home/node/.n8n/custom/n8n-nodes-weather/dist
COPY ./package.json /home/node/.n8n/custom/n8n-nodes-weather/package.json
USER node
```

```bash
npm run build
docker build -t n8n-with-weather .
docker run -it --rm -p 5678:5678 n8n-with-weather
```

Alternatif olarak, gömmek yerine klasörü çalışma anında mount edin:

```bash
docker run -it --rm -p 5678:5678 \
  -v "$(pwd)":/home/node/.n8n/custom/n8n-nodes-weather \
  n8nio/n8n:latest
```

## Test kontrol listesi

1. **Build temiz:** `npm run build` TS hatası olmadan `dist/` üretir.
2. **Lint temiz:** `npm run lint` geçer (community eklentisi doğrulamanın kontrol
   ettiği kuralları zorlar).
3. **Node görünüyor:** node arama panelinde ikonuyla çıkar.
4. **Credential çalışıyor:** credential'ı oluşturup **Save**'e tıklayın — `test`
   isteği başarılı olmalı.
5. **Mutlu yol:** node'u geçerli input'la çalıştırın; output JSON'u inceleyin.
6. **Birden fazla item:** önceki bir node'dan 2–3 item besleyin; her birini
   işlediğini doğrulayın (özellikle programmatic node'lar).
7. **Hata yolu:** "Continue On Fail"'i etkinleştirin, hatalı değer besleyin; çökme
   yerine bir `{ error }` item'ı aldığınızı doğrulayın.
8. **Expression'lar:** bir parametreyi `={{$json.city}}` gibi bir ifadeye ayarlayın
   ve item başına çözüldüğünü doğrulayın.

## Hata ayıklama ipuçları

- **`Could not find node type`** → `package.json`'daki `n8n` anahtarı yollarının
  derlenmiş `dist/...js` dosyalarını gösterdiğini ve yeniden build ettiğinizi kontrol
  edin.
- **İkon eksik** → SVG `dist/`'e kopyalanmamış. `gulp build:icons`'un çalıştığını
  (klasik araç zinciri) ve `icon: 'file:...'` dosya adının eşleştiğini doğrulayın.
- **Credential uygulanmıyor** → programmatic node'larda düz `httpRequest` yerine
  `httpRequestWithAuthentication` kullanın ve credential `name`'i eşleşmeli.
- **Değişiklikler görünmüyor** → yeniden build edip n8n'i başlatın (Yöntem B/C hot
  reload yapmaz).
- **Ayrıntılı log:** `n8n start` öncesi `export N8N_LOG_LEVEL=debug`.

Sonraki: herkes için yayınlayın →
[09 — Community node yayınlama](09-community-node-yayinlama.md).
