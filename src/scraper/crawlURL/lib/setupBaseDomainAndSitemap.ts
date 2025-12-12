import { parseSiteMap } from "@/lib/sitemap";
import { UrlWithDepth } from "@/types";

export const setupBaseDomainAndSitemap = async (
  normalizedStartURL: string,
  originalStartURL: string,
  urlLeftToScrape: UrlWithDepth[],
  ignoreSiteMap: boolean
): Promise<string> => {
  try {
    const startUrl = new URL(normalizedStartURL);
    const baseDomain = startUrl.hostname;

    if (!ignoreSiteMap) {
      const sitemapUrls = await parseSiteMap(originalStartURL);
      sitemapUrls?.forEach((link) =>
        urlLeftToScrape.push({ url: link, depth: 0 })
      );
    }

    return baseDomain;
  } catch {
    return "";
  }
};

