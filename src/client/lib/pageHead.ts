import { translateCurrent } from "@/client/lib/i18n";

/** Carried on the title meta entry so active-route title refreshes never read
 *  preloaded (not-yet-navigated) route heads. */
export const PAGE_TITLE_NAME_FIELD = "openSeoPageTitleName";

interface PageHeadMeta {
  title: string;
  [PAGE_TITLE_NAME_FIELD]?: string;
}

// Page name first: browsers cut long tab titles from the end, so with several
// tabs open a product-first title would make them all look the same.
export function pageHead(pageName: string) {
  const titleMeta: PageHeadMeta = {
    title: `${translateCurrent(pageName)} - OpenSEO`,
    [PAGE_TITLE_NAME_FIELD]: pageName,
  };
  return { meta: [titleMeta] };
}

/** The page name carried by the active matches' title meta, if any. */
export function activePageName(matches: readonly { meta?: unknown }[]) {
  for (let matchIndex = matches.length - 1; matchIndex >= 0; matchIndex--) {
    const meta = matches[matchIndex]?.meta;
    if (!Array.isArray(meta)) continue;
    for (let metaIndex = meta.length - 1; metaIndex >= 0; metaIndex--) {
      const entry: unknown = meta[metaIndex];
      if (!entry || typeof entry !== "object") continue;
      const pageName: unknown = Reflect.get(entry, PAGE_TITLE_NAME_FIELD);
      if (typeof pageName === "string") return pageName;
    }
  }
  return null;
}

export function pageTitleFor(pageName: string | null) {
  return pageName ? `${translateCurrent(pageName)} - OpenSEO` : "OpenSEO";
}
