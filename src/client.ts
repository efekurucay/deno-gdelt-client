// src/client.ts

import { IArticleListResponse, ITimelineResponse, IExtractedArticle } from "./types.ts";
import { GdeltQueryBuilder } from "./query_builder.ts";
import { DOMParser, Readability } from "../deps.ts";
import { GDELT_API_BASE_URL } from "./constants.ts";
import { GdeltApiError } from "./errors.ts";

/** İstemci yapılandırma seçenekleri */
export interface IGdeltClientConfig {
  /** Yeniden deneme sayısı. Varsayılan: 3 */
  retryAttempts?: number;
  /** Yeniden deneme arasındaki başlangıç gecikmesi (ms). Varsayılan: 1000 */
  retryDelay?: number;
}

/**
 * GDELT 2.0 DOC API için ana istemci sınıfı.
 * @example
 * const client = new GdeltClient();
 * const articles = await client.getArticles('"yapay zeka"');
 */
export class GdeltClient {
  private readonly config: IGdeltClientConfig;

  /**
   * Yeni bir GdeltClient örneği oluşturur.
   * @param config İstemci yapılandırma seçenekleri (yeniden deneme sayısı, gecikme vb.).
   */
  constructor(config: IGdeltClientConfig = {}) {
    this.config = {
      retryAttempts: config.retryAttempts ?? 3,
      retryDelay: config.retryDelay ?? 1000,
    };
  }
  /**
   * API'ye temel bir istek gönderen özel (private) metot.
   */
  private async _fetchApi<T>(mode: string, params: URLSearchParams): Promise<T> {
    const url = new URL(GDELT_API_BASE_URL);
    url.search = params.toString();
    url.searchParams.set("mode", mode);
    url.searchParams.set("format", "json");

    console.log(`[GDELT İsteği]: ${url.toString()}`);

    let lastError: Error | null = null;

    for (let i = 0; i < this.config.retryAttempts!; i++) {
      try {
        const response = await fetch(url);

        // 4xx hataları (istemci hataları) için yeniden deneme yapma.
        if (response.status >= 400 && response.status < 500) {
          const body = await response.text();
          throw new GdeltApiError(`Kalıcı GDELT API hatası: ${response.status}`, response.status, body);
        }

        if (!response.ok) {
          const body = await response.text();
          throw new GdeltApiError(`Geçici GDELT API hatası: ${response.status}`, response.status, body);
        }

        return await response.json() as T;
      } catch (error) {
        lastError = error;
        console.warn(`[GDELT İsteği] Deneme #${i + 1} başarısız oldu. Hata: ${error.message}`);
        if (i < this.config.retryAttempts! - 1) {
          const delay = this.config.retryDelay! * Math.pow(2, i);
          console.log(`[GDELT İsteği] ${delay}ms sonra yeniden denenecek...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError!; // Tüm denemeler başarısız olursa son hatayı fırlat.
  }

  /**
   * Belirtilen sorguyla eşleşen makalelerin bir listesini alır.
   * @param query Sorgu metni veya bir GdeltQueryBuilder nesnesi.
   * @param options Ek sorgu parametreleri (timespan, maxrecords vb.).
   */
  /**
   * Belirtilen sorguyla eşleşen makalelerin bir listesini alır.
   * @param query Sorgu metni veya bir GdeltQueryBuilder nesnesi.
   * @param options Ek sorgu parametreleri (timespan, maxrecords vb.).
   * @returns Makale listesi ve sorgu bilgileri içeren bir nesne.
   */
  public async getArticles(
    query: string | GdeltQueryBuilder,
    options: { timespan?: string; maxrecords?: number } = {},
  ): Promise<IArticleListResponse> {
    const finalQuery = (typeof query === 'string') ? query : query.build();
    const params = new URLSearchParams({
      query: finalQuery,
      timespan: options.timespan ?? '1d', // Varsayılan 1 gün
      maxrecords: (options.maxrecords ?? 100).toString(),
    });

    return this._fetchApi<IArticleListResponse>("artlist", params);
  }

  /**
   * Belirtilen sorgu için bir zaman çizelgesi verisi alır.
   * @param mode Zaman çizelgesi modu (örn: 'timelinevol', 'timelinetone').
   * @param query Sorgu metni veya bir GdeltQueryBuilder nesnesi.
   * @param options Ek sorgu parametreleri (timespan, timezoom vb.).
   */
  /**
   * Belirtilen sorgu için bir zaman çizelgesi verisi alır.
   * @param mode Zaman çizelgesi modu (örn: 'timelinevol', 'timelinetone').
   * @param query Sorgu metni veya bir GdeltQueryBuilder nesnesi.
   * @param options Ek sorgu parametreleri (timespan, timezoom vb.).
   * @returns Zaman çizelgesi veri noktalarını içeren bir nesne.
   */
  public async getTimeline(
    mode: 'timelinevol' | 'timelinetone' | 'timelinesourcecountry',
    query: string | GdeltQueryBuilder,
    options: { timespan?: string; timezoom?: boolean } = {},
  ): Promise<ITimelineResponse> {
    const params = new URLSearchParams();
    const queryString = query instanceof GdeltQueryBuilder ? query.build() : query;
    params.set("query", queryString);

    if (options.timespan) {
      params.set("timespan", options.timespan);
    }
    if (options.timezoom) {
      params.set("timezoom", "true");
    }

    return await this._fetchApi<ITimelineResponse>(mode, params);
  }

  /**
   * Verilen bir URL'den makale içeriğini çeker ve ayrıştırır.
   * @param url Makalenin tam URL'si.
   * @returns Ayrıştırılmış makale içeriği veya null.
   */
  /**
   * Verilen bir URL'den makale içeriğini çeker ve ayrıştırır.
   * Readability kütüphanesini kullanarak ana metni, başlığı ve diğer bilgileri çıkarır.
   * @param url Makalenin tam URL'si.
   * @returns Ayrıştırılmış makale içeriği veya bir hata durumunda null.
   */
  public async getArticleContent(url: string): Promise<IExtractedArticle | null> {
    try {
      const response = await fetch(url, { headers: { 'User-Agent': 'Deno/1.0' } });
      if (!response.ok || !response.body) {
        console.error(`Makale içeriği alınamadı: ${url} - Durum: ${response.status}`);
        return null;
      }

      const html = await response.text();
      const doc = new DOMParser().parseFromString(html, "text/html");

      if (!doc) {
        console.error(`HTML ayrıştırılamadı: ${url}`);
        return null;
      }

      const reader = new Readability(doc);
      const article = reader.parse();

      return article as IExtractedArticle;

    } catch (error) {
      console.error(`Makale içeriği çekilirken hata oluştu: ${url}`, error);
      return null;
    }
  }
}
