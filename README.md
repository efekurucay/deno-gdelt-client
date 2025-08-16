# Deno GDELT Client

Modern, sıfır bağımlılıklı, tür-güvenli (type-safe) ve akıcı bir arayüze sahip GDELT 2.0 DOC API istemcisi. Deno için özel olarak geliştirilmiştir.

[![Deno CI](https://github.com/your-username/deno-gdelt-client/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/deno-gdelt-client/actions/workflows/ci.yml)

## ✨ Özellikler

- **Akıcı Sorgu Oluşturucu:** Karmaşık GDELT sorgularını kolayca ve okunabilir bir şekilde oluşturun.
- **Tür Güvenliği:** API yanıtları için TypeScript türleri ile geliştirme sırasında hataları en aza indirin.
- **Sıfır Bağımlılık (Runtime):** Sadece Deno'nun yerleşik araçlarını kullanır.
- **İstek Yeniden Deneme:** Geçici ağ hatalarına karşı dayanıklılık için yapılandırılabilir yeniden deneme mantığı.
- **Makale İçeriği Çekme:** Verilen makale URL'lerinden ana metni, başlığı ve diğer meta verileri akıllıca çıkarır.

## 🚀 Kurulum

Kütüphaneyi projenizin `mod.ts` veya herhangi bir dosyasına doğrudan URL ile import edin:

```typescript
import { GdeltClient, GdeltQueryBuilder } from "https://deno.land/x/your_module_name/mod.ts";
```

_(Not: Henüz deno.land/x üzerinde yayınlanmadı. Yayınlandıktan sonra URL güncellenecektir.)_

##  kullanımı

### Temel Kullanım

```typescript
import { GdeltClient } from "./mod.ts";

const client = new GdeltClient();

// 'yapay zeka' içeren son 24 saatteki makaleleri al
const articlesResponse = await client.getArticles('"yapay zeka"', { maxrecords: 10 });

for (const article of articlesResponse.articles) {
  console.log(article.title);
}
```

### Akıcı Sorgu Oluşturucu (Query Builder)

```typescript
import { GdeltClient, GdeltQueryBuilder } from "./mod.ts";

const client = new GdeltClient();

const query = new GdeltQueryBuilder()
  .phrase("iklim değişikliği")
  .fromCountry("Turkey")
  .withTheme("ENV_CLIMATECHANGE")
  .not("fosil yakıtlar");

// Oluşturulan sorgu ile zaman çizelgesi verisi al
const timeline = await client.getTimeline("timelinevol", query, { timespan: "14d" });

console.log(timeline.timeline);
```

### Makale İçeriği Çekme

```typescript
import { GdeltClient } from "./mod.ts";

const client = new GdeltClient();

const articleUrl = "https://www.example.com/some-news-article.html";
const content = await client.getArticleContent(articleUrl);

if (content) {
  console.log("Başlık:", content.title);
  console.log("Özet:", content.excerpt);
}
```

## ⚙️ Geliştirme

Projeyi klonladıktan sonra testleri çalıştırmak için:

```bash
deno test --allow-net
```

Örnek kullanım dosyasını çalıştırmak için:

```bash
deno run --allow-net examples/basic_usage.ts
```
