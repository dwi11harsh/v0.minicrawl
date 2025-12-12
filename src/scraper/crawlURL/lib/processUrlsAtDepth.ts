import { Document, FailedUrl, ScrapeOptions, UrlWithDepth } from "@/types";
import { isLimitReached } from "./isLimitReached";
import { scrapeAndHandleUrl } from "./scrapeAndHandleUrl";

export const processUrlsAtDepth = async (
  urlsForCurrentDepth: UrlWithDepth[],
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
  limit: number,
  scraperOptions: ScrapeOptions
): Promise<boolean> => {
  for (const urlItem of urlsForCurrentDepth) {
    if (isLimitReached(visited, failedUrls, limit)) {
      return true;
    }

    const url = urlItem.url;

    if (visited.has(url)) {
      continue;
    }

    visited.add(url);

    await scrapeAndHandleUrl(
      url,
      currentDepth,
      maxDepth,
      onlySameDomain,
      allowExternalLinks,
      ignoreRobotsTxt,
      baseDomain,
      visited,
      urlLeftToScrape,
      results,
      failedUrls,
      scraperOptions
    );

    if (isLimitReached(visited, failedUrls, limit)) {
      return true;
    }
  }

  return false;
};

