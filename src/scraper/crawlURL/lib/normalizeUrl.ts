export const normalizeUrl = (url: string): string => {
  try {
    const urlObj = new URL(url);
    urlObj.hash = "";
    return urlObj.href;
  } catch {
    return url;
  }
};

