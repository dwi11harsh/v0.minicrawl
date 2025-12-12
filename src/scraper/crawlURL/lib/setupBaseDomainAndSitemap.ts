import { parseSiteMap } from "@/lib/sitemap";
import { UrlWithDepth } from "@/types";

export const setupBaseDomainAndSitemap = async (
  normalizedStartURL: string,
  originalStartURL: string,
  urlLeftToScrape: UrlWithDepth[]
): Promise<string> => {
  try {
    const startUrl = new URL(normalizedStartURL);
    const baseDomain = startUrl.hostname;

    const sitemapUrls = await parseSiteMap(originalStartURL);
    sitemapUrls?.forEach((link) =>
      urlLeftToScrape.push({ url: link, depth: 0 })
    );

    return baseDomain;
  } catch {
    return "";
  }
};

