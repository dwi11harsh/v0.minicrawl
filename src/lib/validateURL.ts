// URL validation
import { ValidationError } from "@/lib/error";
import { z } from "zod";

export const validateURL = (url: string): void => {
  if (!url || typeof url !== "string" || url.trim().length === 0) {
    throw new ValidationError("URL cannot be empty", {
      field: "url",
      providedValue: url,
    });
  }

  // starts with http:// or https://
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    throw new ValidationError("URL must start with http:// or https://", {
      field: "url",
      providedValue: url,
    });
  }

  //  valid domain format
  try {
    const urlObj = new URL(url);

    // has at least one dot and valid characters
    const hostname = urlObj.hostname;
    if (!hostname || hostname.length === 0) {
      throw new ValidationError("URL must contain a valid domain", {
        field: "url",
        providedValue: url,
      });
    }

    if (!hostname.includes(".") && !hostname.match(/^\[?[\da-fA-F:]+]?$/)) {
      throw new ValidationError("URL must contain a valid domain name", {
        field: "url",
        providedValue: url,
      });
    }
  } catch (err) {
    if (err instanceof ValidationError) {
      throw err;
    }
    throw new ValidationError("Invalid URL format", {
      field: "url",
      providedValue: url,
      cause: err instanceof Error ? err : undefined,
    });
  }
};

const urlSchema = z
  .string()
  .min(1, "URL cannot be empty")
  .refine(
    (url) => {
      try {
        validateURL(url);
        return true;
      } catch {
        return false;
      }
    },
    {
      message:
        "URL must start with http:// or https:// and contain a valid domain",
    }
  );

export const scrapeRequestSchema = z.object({
  url: urlSchema,
  formats: z.array(z.enum(["markdown", "html", "links"])).default(["markdown"]),
  headers: z.record(z.string(), z.string()).optional(),
  timeout: z.number().optional(),
  engine: z.enum(["playwright", "fetch"]).default("fetch"),
  screenshot: z.boolean().default(false),
  screenshotFullPage: z.boolean().default(true),
  includeMarkdown: z.boolean().default(true),
  includeMetadata: z.boolean().default(true),
  includeLinks: z.boolean().default(false),
  includeSitemap: z.boolean().default(false),
});

export const crawlRequestSchema = z.object({
  url: urlSchema,
  limit: z
    .number()
    .nonnegative()
    .min(1, "call scrape endpoint for this usecase")
    .max(50, "contact developers to increase limit")
    .default(15),
  formats: z.array(z.enum(["markdown", "html", "links"])).default(["markdown"]),
  onlySameDomain: z.boolean().default(true),
  maxDepth: z
    .number()
    .nonnegative()
    .min(1)
    .max(5, "contact developers to increase limit")
    .default(5),
  ignoreRobotsTxt: z.boolean().default(false),
  ignoreSiteMap: z.boolean().default(false),
  allowExternalLinks: z.boolean().default(false),
  scraperOptions: z
    .object({
      engine: z.enum(["playwright", "fetch"]).default("fetch"),
      includeMarkdown: z.boolean().default(true),
      includeMetadata: z.boolean().default(true),
      includeLinks: z.boolean().default(true),
      includeScreenshot: z.boolean().default(false),
      fullPageScreenshot: z.boolean().default(true),
      includeSitemap: z.boolean().default(false),
    })
    .default({
      engine: "fetch",
      includeMarkdown: true,
      includeMetadata: true,
      includeLinks: true,
      includeScreenshot: false,
      fullPageScreenshot: true,
      includeSitemap: false,
    }),
});
