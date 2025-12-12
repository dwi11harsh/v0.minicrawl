import logger from "@/lib/logger";
import { scrapeURL } from "@/scraper/scrapeURL";
import { Document, FailedUrl, ScrapeOptions, UrlWithDepth } from "@/types";
import { checkUrlAllowedByRobots } from "./checkUrlAllowedByRobots";
import { extractAndQueueLinks } from "./extractAndQueueLinks";

export const scrapeAndHandleUrl = async (
  url: string,
  currentDepth: number,
  maxDepth: number,
  onlySameDomain: boolean,
  allowExternalLinks: boolean,
  ignoreRobotsTxt: boolean,
  baseDomain: string,
  visited: Set<string>,
  urlLeftToScrape: UrlWithDepth[],
  results: Document[],
  failedUrls: FailedUrl[],
  scraperOptions: ScrapeOptions
): Promise<void> => {
  const isAllowed = await checkUrlAllowedByRobots(url, ignoreRobotsTxt);
  if (!isAllowed) {
    logger.error(`URL blocked by robots.txt: ${url}`);
    failedUrls.push({ url: url, error: "Blocked by robots.txt" });
    return;
  }

  try {
    const document = await scrapeURL(
      url,
      scraperOptions.engine!,
      scraperOptions.includeMarkdown!,
      scraperOptions.includeMetadata!,
      scraperOptions.includeLinks!,
      scraperOptions.includeScreenshot!,
      scraperOptions.fullPageScreenshot!,
      scraperOptions.includeSitemap!
    );

    results.push(document);

    if (scraperOptions.includeLinks) {
      extractAndQueueLinks(
        document,
        currentDepth,
        maxDepth,
        onlySameDomain,
        allowExternalLinks,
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
