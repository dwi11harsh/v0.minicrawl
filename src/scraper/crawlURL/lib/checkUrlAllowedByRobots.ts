import { checkRobotsTxt } from "@/lib/robots-txt";

export const checkUrlAllowedByRobots = async (
  url: string,
  ignoreRobotsTxt: boolean
): Promise<boolean> => {
  if (ignoreRobotsTxt) {
    return true;
  }

  try {
    return await checkRobotsTxt(url);
  } catch {
    return true;
  }
};

