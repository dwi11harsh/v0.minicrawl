import { CrawlDataStructures } from "@/types";

export const initializeCrawlData = (
  startURL: string
): CrawlDataStructures => {
  return {
    visited: new Set<string>(),
    urlLeftToScrape: [{ url: startURL, depth: 0 }],
    results: [],
    failedUrls: [],
  };
};

