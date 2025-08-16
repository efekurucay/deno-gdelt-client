// src/types.ts

/** GDELT tarafından döndürülen tek bir makaleyi temsil eder. */
export interface IArticle {
  url: string;
  url_mobile: string | null;
  title: string;
  seendate: string; // Biçim: YYYYMMDDHHMMSS
  socialimage: string;
  domain: string;
  language: string;
  sourcecountry: string;
}

/** 'artlist' modu için API yanıtını temsil eder. */
export interface IArticleListResponse {
  count: number;
  articles: IArticle[];
}

/** Zaman çizelgesi verisindeki tek bir noktayı temsil eder. */
export interface ITimelinePoint {
  date: string; // Biçim: YYYY-MM-DD HH:mm:ss
  value: number; // Kapsama yüzdesi
  norm?: number; // Sadece 'timelinevolraw' modunda toplam makale sayısı
}

/** 'timelinevol' ve benzeri modlar için API yanıtını temsil eder. */
export interface ITimelineResponse {
  timeline: ITimelinePoint[];
}

/** Readability tarafından çıkarılan makale içeriği */
export interface IExtractedArticle {
  /** Makale başlığı */
  title: string;
  /** Makalenin HTML içeriği */
  content: string;
  /** Makalenin düz metin içeriği */
  textContent: string;
  /** Makale uzunluğu (karakter sayısı) */
  length: number;
  /** Makale özeti */
  excerpt: string;
  /** Yazar(lar) */
  byline: string;
  /** Site adı */
  siteName: string;
}
