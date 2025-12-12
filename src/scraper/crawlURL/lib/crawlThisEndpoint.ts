import { CrawlResult, ScrapeOptions } from "@/types";
import { getUrlsForCurrentDepth } from "./getUrlsForCurrentDepth";
import { initializeCrawlData } from "./initializeCrawlData";
import { isLimitReached } from "./isLimitReached";
import { normalizeUrl } from "./normalizeUrl";
import { processUrlsAtDepth } from "./processUrlsAtDepth";
import { setupBaseDomainAndSitemap } from "./setupBaseDomainAndSitemap";

export const CrawlUrl = async (
  startURL: string,
  limit: number = 15,
  onlySameDomain: boolean = true,
  maxDepth: number = 5,
  ignoreRobotsTxt: boolean = false,
  ignoreSiteMap: boolean = false,
  allowExternalLinks: boolean = false,
  scraperOptions: ScrapeOptions = {
    engine: "fetch",
    includeMarkdown: true,
    includeMetadata: true,
    includeLinks: false,
    includeScreenshot: false,
    fullPageScreenshot: true,
    includeSitemap: false,
  }
): Promise<CrawlResult> => {
  const normalizedStartURL = normalizeUrl(startURL);
  const { visited, urlLeftToScrape, results, failedUrls } =
    initializeCrawlData(normalizedStartURL);

  const baseDomain = await setupBaseDomainAndSitemap(
    normalizedStartURL,
    startURL,
    urlLeftToScrape,
    ignoreSiteMap
  );

  for (let currDepth = 0; currDepth < maxDepth; currDepth++) {
    if (isLimitReached(visited, failedUrls, limit)) {
      break;
    }

    const urlsForCurrentDepth = getUrlsForCurrentDepth(
      urlLeftToScrape,
      currDepth
    );

    const limitReached = await processUrlsAtDepth(
      urlsForCurrentDepth,
      currDepth,
      maxDepth,
      onlySameDomain,
      allowExternalLinks,
      ignoreRobotsTxt,
      baseDomain,
      visited,
      urlLeftToScrape,
      results,
      failedUrls,
      limit,
      scraperOptions
    );

    if (limitReached) {
      break;
    }
  }

  return {
    results,
    failedUrls,
    visited: visited.size,
    total: visited.size + failedUrls.length,
  };
};
