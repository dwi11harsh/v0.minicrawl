import logger from "@/lib/logger";
import { scrapeURL } from "@/scraper/scrapeURL";
import { Document, FailedUrl, ScrapeOptions, UrlWithDepth } from "@/types";
import { extractAndQueueLinks } from "./extractAndQueueLinks";

export const scrapeAndHandleUrl = async (
  url: string,
  currentDepth: number,
  maxDepth: number,
  onlySameDomain: boolean,
  baseDomain: string,
  visited: Set<string>,
  urlLeftToScrape: UrlWithDepth[],
  results: Document[],
  failedUrls: FailedUrl[],
  scraperOptions: ScrapeOptions
): Promise<void> => {
  try {
    const document = await scrapeURL(
      url,
      scraperOptions.engine,
      scraperOptions.includeMarkdown,
      scraperOptions.includeMetadata,
      scraperOptions.includeLinks,
      scraperOptions.includeScreenshot,
      scraperOptions.fullPageScreenshot
    );

    results.push(document);

    if (scraperOptions.includeLinks) {
      extractAndQueueLinks(
        document,
        currentDepth,
        maxDepth,
        onlySameDomain,
        baseDomain,
        visited,
        urlLeftToScrape
      );
    }
  } catch (e) {
    logger.error(`error occurred while fetching ${url}:`, e.message);
    failedUrls.push({ url: url, error: e.message });
  }
};

