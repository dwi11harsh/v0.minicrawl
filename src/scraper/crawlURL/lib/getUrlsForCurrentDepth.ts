import { UrlWithDepth } from "@/types";

export const getUrlsForCurrentDepth = (
  urlLeftToScrape: UrlWithDepth[],
  currentDepth: number
): UrlWithDepth[] => {
  const urlsForCurrentDepth = urlLeftToScrape.filter(
    (item) => item.depth === currentDepth
  );

  const remaining = urlLeftToScrape.filter(
    (item) => item.depth !== currentDepth
  );

  urlLeftToScrape.splice(0, urlLeftToScrape.length, ...remaining);

  return urlsForCurrentDepth;
};

