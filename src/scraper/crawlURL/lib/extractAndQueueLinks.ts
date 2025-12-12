import { extractLinks } from "@/scraper/scrapeURL/lib/links";
import { Document, UrlWithDepth } from "@/types";

export const extractAndQueueLinks = (
  document: Document,
  currentDepth: number,
  maxDepth: number,
  onlySameDomain: boolean,
  baseDomain: string,
  visited: Set<string>,
  urlLeftToScrape: UrlWithDepth[]
): void => {
  if (currentDepth >= maxDepth - 1 || !document.html) {
    return;
  }

  const links = extractLinks(document.url, document.html);

  for (const link of links) {
    try {
      const linkObj = new URL(link);
      const isSameDomain = onlySameDomain
        ? linkObj.hostname === baseDomain
        : true;
      const isNotVisited = !visited.has(link);
      const isNotInQueue = !urlLeftToScrape.some((item) => item.url === link);

      if (isSameDomain && isNotVisited && isNotInQueue) {
        urlLeftToScrape.push({
          url: link,
          depth: currentDepth + 1,
        });
      }
    } catch {
      // Invalid URL, skip
    }
  }
};

