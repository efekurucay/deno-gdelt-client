// examples/basic_usage.ts
import { GdeltClient, GdeltQueryBuilder } from "../mod.ts";

async function main() {
  console.log("GDELT Deno Client - Örnek Kullanım\n");

  const client = new GdeltClient({
    retryAttempts: 2,
    retryDelay: 500,
  });

  // --- Örnek 1: Basit makale sorgusu --- 
  console.log("--- Örnek 1: 'yapay zeka' içeren makaleler ---");
  try {
    const articles = await client.getArticles('"yapay zeka"', { maxrecords: 5 });
    console.log(`Bulunan makale sayısı: ${articles.articles.length}`);
    for (const article of articles.articles) {
      console.log(`  - [${article.sourcecountry}] ${article.title}`);
    }

    // İlk makalenin içeriğini çekmeyi dene
    if (articles.articles.length > 0) {
      const firstUrl = articles.articles[0].url;
      console.log(`\nİlk makalenin içeriği çekiliyor: ${firstUrl}`);
      const content = await client.getArticleContent(firstUrl);
      if (content) {
        console.log(`  Başlık: ${content.title}`);
        console.log(`  Özet: ${content.excerpt.substring(0, 150)}...`);
      }
    }

  } catch (error) {
    console.error("Makale sorgusu başarısız:", error);
  }

  // --- Örnek 2: Gelişmiş sorgu ile zaman çizelgesi --- 
  console.log("\n--- Örnek 2: Türkiye kaynaklı ve iklim temalı haberlerin hacim zaman çizelgesi ---");
  try {
    const query = new GdeltQueryBuilder()
      .phrase("iklim değişikliği")
      .fromCountry("Turkey")
      .withTheme("ENV_CLIMATECHANGE");

    const timeline = await client.getTimeline('timelinevol', query, { timespan: '7d' });
    console.log(`Zaman çizelgesi için ${timeline.timeline.length} veri noktası bulundu.`);
    timeline.timeline.slice(0, 5).forEach(point => {
      console.log(`  - ${point.date}: ${point.value}%`);
    });

  } catch (error) {
    console.error("Zaman çizelgesi sorgusu başarısız:", error);
  }
}

main().catch(console.error);
