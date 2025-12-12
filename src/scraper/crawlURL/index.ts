import { updateJob } from "@/lib/job-store";
import logger from "@/lib/logger";
import { CrawlResult, ScrapeOptions } from "@/types";
import { getUrlsForCurrentDepth } from "./lib/getUrlsForCurrentDepth";
import { initializeCrawlData } from "./lib/initializeCrawlData";
import { isLimitReached } from "./lib/isLimitReached";
import { normalizeUrl } from "./lib/normalizeUrl";
import { processUrlsAtDepth } from "./lib/processUrlsAtDepth";
import { setupBaseDomainAndSitemap } from "./lib/setupBaseDomainAndSitemap";

export const CrawlUrl = async (
  startURL: string,
  limit: number,
  onlySameDomain: boolean,
  maxDepth: number,
  ignoreRobotsTxt: boolean,
  ignoreSiteMap: boolean,
  allowExternalLinks: boolean,
  scraperOptions: ScrapeOptions,
  jobId?: string
): Promise<CrawlResult> => {
  try {
    const normalizedStartURL = normalizeUrl(startURL);
    const { visited, urlLeftToScrape, results, failedUrls } =
      initializeCrawlData(normalizedStartURL);

    const baseDomain = await setupBaseDomainAndSitemap(
      normalizedStartURL,
      startURL,
      urlLeftToScrape,
      ignoreSiteMap
    );

    if (jobId) {
      logger.info(
        `Starting crawl for ${normalizedStartURL} with base domain: ${baseDomain}, limit: ${limit}`
      );
    }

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

      // Update job progress after processing each depth
      if (jobId) {
        const crawlableTotal = urlLeftToScrape.length + visited.size;
        updateJob(jobId, {
          completed: results.length,
          total: crawlableTotal,
          failedUrls: failedUrls.map((f) => ({
            url: f.url,
            error: f.error || "Unknown error",
          })),
        });
      }

      if (limitReached) {
        break;
      }
    }

    const crawlResult = {
      results,
      failedUrls,
      visited: visited.size,
      total: visited.size + failedUrls.length,
    };

    if (jobId) {
      logger.info(
        `Crawl completed. Results: ${results.length}, Visited: ${visited.size}, Failed: ${failedUrls.length}`
      );
      updateJob(jobId, {
        status: "completed",
        results: results,
        failedUrls: failedUrls.map((f) => ({
          url: f.url,
          error: f.error || "Unknown error",
        })),
        completed: results.length,
        total: visited.size,
      });
    }

    return crawlResult;
  } catch (e) {
    if (jobId) {
      updateJob(jobId, {
        status: "failed",
        error: e instanceof Error ? e.message : String(e),
      });
    }
    throw e;
  }
};
