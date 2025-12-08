import { ValidationError } from "./error";

export const getBaseURL = (url: string): string => {
  try {
    const processedUrl = new URL(url);
    return processedUrl.origin;
  } catch (e) {
    throw new ValidationError("error getting base URL", {
      field: "URL",
      providedValue: url,
    });
  }
};
