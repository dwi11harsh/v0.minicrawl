export const extractAllLinksFromXml = (obj: any): string[] => {
  const links: string[] = [];

  const traverse = (current: any) => {
    // base case
    if (current == null) {
      return;
    }

    // (if array) recursive traversal of each element
    if (Array.isArray(current)) {
      current.forEach((item) => traverse(item));
      return;
    }

    // for objects
    if (typeof current === "object") {
      // found any loc
      if (current.loc) {
        // loc's are arrays
        if (Array.isArray(current.loc)) {
          current.loc.forEach((link) => {
            if (typeof link === "string" && link.trim()) {
              links.push(link);
            }
          });
        } else if (typeof current.loc === "string" && current.loc.trim()) {
          links.push(current.loc);
        }
      }

      // traverse all other values
      Object.values(current).forEach((value) => traverse(value));

      return;
    }
  };

  traverse(obj);
  return links;
};
