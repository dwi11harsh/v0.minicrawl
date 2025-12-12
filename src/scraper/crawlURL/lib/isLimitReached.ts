import { FailedUrl } from "@/types";

export const isLimitReached = (
  visited: Set<string>,
  failedUrls: FailedUrl[],
  limit: number
): boolean => {
  return visited.size + failedUrls.length >= limit;
};

