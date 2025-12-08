import axios, { AxiosResponse } from "axios";
import robotsParser from "robots-parser";
import { RobotsTxtError, ValidationError } from "./error";
import { getBaseURL } from "./getBaseUrl";

export const checkRobotsTxt = async (
  url: string,
  userAgent: string = "*"
): Promise<boolean> => {
  try {
    // 1. get base url
    const baseUrl = getBaseURL(url);

    // 2. fetch robots.txt
    let response: AxiosResponse<string>;
    try {
      response = await axios.get<string>(`${baseUrl}/robots.txt`);
    } catch (e) {
      // when no robots.txt
      return true;
    }

    // 3. response validation
    if (!response.data || typeof response.data !== "string") {
      // when no robots.txt
      return true;
    }

    // 4.parse using "robots-parser"
    const robots = robotsParser(baseUrl, response.data);

    // 5. check if the specific URL path is allowed
    return robots.isAllowed(url, userAgent) ?? true;
  } catch (e) {
    // throw validation error as it is
    if (e instanceof ValidationError) {
      throw e;
    }

    // same for robots.txt error
    if (e instanceof RobotsTxtError) {
      throw e;
    }

    // if unknown error - scrape it
    return true;
  }
};
