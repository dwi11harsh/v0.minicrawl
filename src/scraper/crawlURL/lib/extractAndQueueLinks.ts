import { extractLinks } from "@/scraper/scrapeURL/lib/links";
import { Document, UrlWithDepth } from "@/types";

export const extractAndQueueLinks = (
  document: Document,
  currentDepth: number,
  maxDepth: number,
  onlySameDomain: boolean,
  allowExternalLinks: boolean,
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
      const isSameDomain = linkObj.hostname === baseDomain;
      const domainAllowed = allowExternalLinks
        ? true
        : onlySameDomain
        ? isSameDomain
        : true;
      const isNotVisited = !visited.has(link);
      const isNotInQueue = !urlLeftToScrape.some((item) => item.url === link);

      if (domainAllowed && isNotVisited && isNotInQueue) {
        urlLeftToScrape.push({
          url: link,
          depth: currentDepth + 1,
        });
      }
    } catch {
    }
  }
};

