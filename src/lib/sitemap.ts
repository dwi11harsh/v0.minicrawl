import axios from "axios";
import { parseStringPromise } from "xml2js";
import { getBaseURL } from "./getBaseUrl";
import { extractAllLinksFromXml } from "./links-from-xml";
import logger from "./logger";

export const parseSiteMap = async (
  url: string
): Promise<string[] | undefined> => {
  try {
    const baseUrl = getBaseURL(url);

    const response = await axios.get(`${baseUrl}/sitemap.xml`);

    const parsedXml = await parseStringPromise(response.data);

    const linksFromSiteMap = extractAllLinksFromXml(parsedXml);

    return linksFromSiteMap;
  } catch (e) {
    logger.error(
      `error occured while parsing sitemap \n url = ${url} \n error_message = ${e.message}`
    );
    return;
  }
};
