// tests/query_builder.test.ts
import { assertEquals } from "../dev_deps.ts";
import { GdeltQueryBuilder } from "../src/query_builder.ts";

Deno.test("GdeltQueryBuilder - basit sorgu oluşturma", () => {
  const query = new GdeltQueryBuilder()
    .phrase("iklim değişikliği")
    .fromCountry("Turkey")
    .withTheme("ENV_CLIMATECHANGE")
    .build();
  
  const expected = `"iklim değişikliği" sourcecountry:turkey theme:ENV_CLIMATECHANGE`;
  assertEquals(query, expected);
});
