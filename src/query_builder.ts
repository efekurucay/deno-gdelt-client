// src/query_builder.ts

/**
 * GDELT API'si için akıcı bir sorgu oluşturucu.
 * Metotları zincirleyerek karmaşık sorgular oluşturmanızı sağlar.
 * @example
 * const query = new GdeltQueryBuilder()
 *   .phrase("iklim değişikliği")
 *   .fromCountry("Turkey")
 *   .withTheme("ENV_CLIMATECHANGE");
 */
export class GdeltQueryBuilder {
  private components: string[] = [];

  /** Sorguya tam bir ifade ekler (tırnak içinde arama). */
  /**
   * Sorguya tırnak içinde bir ifade ekler.
   * @param text Aranacak tam ifade.
   */
  public phrase(text: string): this {
    this.components.push(`"${text}"`);
    return this;
  }

  /** Kaynak ülkeye göre filtreler. */
  /**
   * Kaynak ülkeye göre filtreler.
   * @param country Ülke kodu (örn: "US", "Turkey").
   */
  public fromCountry(country: string): this {
    // GDELT API küçük harf ve boşluksuz formatı sever.
    const normalizedCountry = country.toLowerCase().replace(/\s/g, '');
    this.components.push(`sourcecountry:${normalizedCountry}`);
    return this;
  }

  /** GDELT GKG temasına göre filtreler. */
  /**
   * GDELT GKG temasına göre filtreler.
   * @param theme GKG teması (örn: "ENV_CLIMATECHANGE").
   */
  public withTheme(theme: string): this {
    // Temalar her zaman büyük harf olmalıdır.
    this.components.push(`theme:${theme.toUpperCase()}`);
    return this;
  }

  /** Oluşturulan sorgu metnini döndürür. */
  /** Verilen terimlerden herhangi birini içeren sonuçları arar (term1 OR term2). */
  /**
   * Verilen terimlerden herhangi birini içeren sonuçları arar (term1 OR term2).
   * @param terms Aranacak terimler.
   */
  public anyOf(...terms: string[]): this {
    if (terms.length > 0) {
      this.components.push(`(${terms.join(' OR ')})`);
    }
    return this;
  }

  /** Belirtilen bir terimi sorgudan çıkarır. */
  /**
   * Belirtilen bir terimi sorgudan çıkarır.
   * @param term Çıkarılacak terim.
   */
  public not(term: string): this {
    this.components.push(`-${term}`);
    return this;
  }

  /** Makale tonuna göre filtreler. */
  /**
   * Makale tonuna göre filtreler.
   * @param operator Karşılaştırma operatörü ('>', '<', '=').
   * @param value Ton değeri.
   */
  public withTone(operator: '>' | '<' | '=', value: number): this {
    this.components.push(`tone${operator}${value}`);
    return this;
  }

  /** Belirtilen kelimelerin birbirine yakınlığına göre arama yapar. */
  /**
   * Belirtilen kelimelerin birbirine yakınlığına göre arama yapar.
   * @param distance Kelimeler arasındaki maksimum mesafe.
   * @param words Aranacak kelimeler.
   */
  public withProximity(distance: number, ...words: string[]): this {
    if (words.length > 1) {
      this.components.push(`near${distance}:"${words.join(' ')}"`);
    }
    return this;
  }

  /** Kaynak domaine göre filtreler. */
  /**
   * Kaynak domaine göre filtreler.
   * @param domain Aranacak domain (örn: "nytimes.com").
   * @param exact Sadece bu domainden gelen sonuçları mı arayacak (domainis). Varsayılan: false.
   */
  public fromDomain(domain: string, exact: boolean = false): this {
    const operator = exact ? 'domainis:' : 'domain:';
    this.components.push(`${operator}${domain}`);
    return this;
  }

  /** Oluşturulan sorgu metnini döndürür. */
  /**
   * Oluşturulan sorgu metnini döndürür.
   * @returns Oluşturulan tam sorgu metni.
   */
  public build(): string {
    return this.components.join(' ');
  }
}
