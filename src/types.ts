import { Engine } from "@/scraper/scrapeURL/engines";

export interface Document {
  url: string;
  html?: string;
  markdown?: string;
  links?: string[];
  metadata?: Metadata;
  screenshot?: string;
  siteMap?: string[];
}

export interface ScrapeRequest {
  url: string;
  screenshot?: boolean;
  screenshotFullPage?: boolean;
}

export interface ScrapeResponse {
  success: boolean;
  data?: Document;
  error?: string;
}

export interface CrawlRequest {
  url: string;
  limit?: number;
  maxDepth?: number;
  ignoreRobotsTxt?: boolean;
  ignoreSitemap?: boolean;
  allowExternalLinks?: boolean;
}

export interface CrawlResponse {
  success: boolean;
  data?: Document[];
  error?: string;
}

export interface Metadata {
  title?: string;
  description?: string;
  images?: string[];
  language?: string;
  keywords?: string[];
}

export interface FailedUrl {
  url: string;
  error?: string;
}

export interface UrlWithDepth {
  url: string;
  depth: number;
}

export interface ScrapeOptions {
  engine?: Engine;
  includeMarkdown?: boolean;
  includeMetadata?: boolean;
  includeLinks?: boolean;
  includeScreenshot?: boolean;
  fullPageScreenshot?: boolean;
  includeSitemap?: boolean;
}

export interface CrawlResult {
  results: Document[];
  failedUrls: FailedUrl[];
  visited: number;
  total: number;
}

export interface CrawlDataStructures {
  visited: Set<string>;
  urlLeftToScrape: UrlWithDepth[];
  results: Document[];
  failedUrls: FailedUrl[];
}
