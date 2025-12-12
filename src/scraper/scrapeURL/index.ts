import { htmlToMarkdown } from "@/lib/html-to-markdown";
import { updateJob } from "@/lib/job-store";
import logger from "@/lib/logger";
import { extractMetadata } from "@/lib/metadata";
import { takeScreenshot } from "@/lib/screenshot";
import { parseSiteMap } from "@/lib/sitemap";
import { Document, Metadata } from "@/types";
import { Engine, scrapeWithEngine } from "./engines";
import { extractLinks } from "./lib/links";

export const scrapeURL = async (
  url: string,
  engine: Engine = "fetch",
  includeMarkdown: boolean = true,
  includeMetadata: boolean = true,
  includeLinks: boolean = false,
  includeScreenshot: boolean = false,
  fullPageScreenshot: boolean = true,
  includeSitemap: boolean = false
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

export const crawlURL = async (
  startURL: string,
  limit: number,
  jobId: string,
  onlySameDomain: boolean = true,
  maxDepth: number = 5
  // ignoreRobotsTxt: boolean = false,
  // ignoreSiteMap: boolean = false,
  // allowExternalLinks: boolean = false,
): Promise<void> => {
  try {
    // 1. remove '#' to avoid duplicates
    let normalizedStartURL: string;

    try {
      const startURLObj = new URL(startURL);
      startURLObj.hash = "";

      normalizedStartURL = startURLObj.href;
    } catch {
      // 1.1 fallback to original url if anything goes wrong
      normalizedStartURL = startURL;
    }

    // 2. initialize data structures to keep track
    const visited = new Set<string>();
    const queue: string[] = [normalizedStartURL]; // more url's to process, start with initial url
    const results: Document[] = [];
    const failedUrls: Array<{ url: string; error: string }> = [];

    // 3. basedomain to filter same domain
    let baseDomain: string;
    try {
      const startURLObj = new URL(normalizedStartURL);

      baseDomain = startURLObj.hostname;
    } catch {
      baseDomain = "";
    }

    // 4. log starting process
    logger.info(
      `Starting crawl for ${normalizedStartURL} with base domain: ${baseDomain}, limit: ${limit}`
    );

    // 5. start main crawling loop
    while (queue.length != 0 && results.length < limit) {
      // 5.1 remove first url from queue
      const url = queue.shift()!;

      // 5.2 skip iif already visited
      if (visited.has(url)) {
        logger.info(`Skipping already visited: ${url}`);
        continue;
      }

      // 5.2 if not then add it to visited
      visited.add(url);
      logger.info(
        `Processing URL ${visited.size}/${queue.length + visited.size}: ${url}`
      );

      // 5.3 then try to scrape
      try {
        const document = await scrapeURL(url);

        results.push(document);
        logger.info(
          `Successfully scraped ${url}, total results: ${results.length}`
        );

        // 5.4 extract all the links from html
        if (document.html) {
          const scrapedURLs: string[] = extractLinks(
            document.url,
            document.html
          );

          logger.info(
            `Extracted ${scrapedURLs.length} links from ${document.url}`
          );

          // 5.5 and add to the queue to visit later
          let addedCount = 0;
          for (const link of scrapedURLs) {
            try {
              const linkObj = new URL(link);
              const isSameDomain = linkObj.hostname === baseDomain;
              const isNotVisited = !visited.has(link);
              const isNotInQueue = !queue.includes(link);

              const shouldAdd = onlySameDomain
                ? isSameDomain && isNotVisited && isNotInQueue
                : isNotVisited && isNotInQueue;

              if (shouldAdd) {
                queue.push(link);
                addedCount++;
              } else {
                if (onlySameDomain && linkObj.hostname !== baseDomain) {
                  logger.info(
                    `Filtered out external link: ${link} (domain: ${linkObj.hostname})`
                  );
                }
              }
            } catch {
              // invalid URL, skip
            }
          }
          logger.info(
            `Added ${addedCount} new URLs to queue. Queue size: ${queue.length}`
          );
        }
      } catch (e) {
        logger.info(`Failed to scrape ${url}:`, e.message);
        failedUrls.push({
          url: url,
          error: e instanceof Error ? e.message : String(e),
        });
      }

      const crawlableTotal = queue.length + visited.size;
      updateJob(jobId, {
        completed: results.length,
        total: crawlableTotal,
        failedUrls,
      });
    }

    logger.info(
      `Crawl completed. Results: ${results.length}, Visited: ${visited.size}, Failed: ${failedUrls.length}`
    );

    updateJob(jobId, {
      status: "completed",
      results: results,
      failedUrls,
      completed: results.length,
      total: visited.size,
    });

    return;
  } catch (e) {
    updateJob(jobId, {
      status: "failed",
      error: e instanceof Error ? e.message : String(e),
    });
  }
};
