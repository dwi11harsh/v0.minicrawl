import { htmlToMarkdown } from "@/lib/html-to-markdown";
import { extractMetadata } from "@/lib/metadata";
import { takeScreenshot } from "@/lib/screenshot";
import { parseSiteMap } from "@/lib/sitemap";
import { Document, Metadata } from "@/types";
import { Engine, scrapeWithEngine } from "./engines";
import { extractLinks } from "./lib/links";

export const scrapeURL = async (
  url: string,
  engine: Engine,
  includeMarkdown: boolean,
  includeMetadata: boolean,
  includeLinks: boolean,
  includeScreenshot: boolean,
  fullPageScreenshot: boolean,
  includeSitemap: boolean
): Promise<Document> => {
  const response = await scrapeWithEngine(url, engine);

  let markdown: string | undefined;
  if (includeMarkdown) {
    markdown = htmlToMarkdown(response.html);
  }

  let metadata: Metadata | undefined;
  if (includeMetadata) {
    metadata = extractMetadata(response.html, response.url);
  }

  let links: string[] | undefined;
  if (includeLinks) {
    links = extractLinks(response.url, response.html);
  }

  let screenshot: string | undefined;
  if (includeScreenshot) {
    screenshot = await takeScreenshot(response.url, {
      fullPage: fullPageScreenshot,
    });
  }

  let sitemap: string[] | undefined;
  if (includeSitemap) {
    sitemap = await parseSiteMap(response.url);
  }

  return {
    url: response.url,
    html: response.html,
    ...(markdown ? { markdown } : {}),
    ...(metadata ? { metadata } : {}),
    ...(links ? { links } : {}),
    ...(screenshot ? { screenshot } : {}),
    ...(sitemap ? { sitemap } : {}),
  };
};
