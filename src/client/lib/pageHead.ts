import { translateCurrent } from "@/client/lib/i18n";

let currentPageName: string | null = null;

// Page name first: browsers cut long tab titles from the end, so with several
// tabs open a product-first title would make them all look the same.
export function pageHead(pageName: string) {
  currentPageName = pageName;
  return { meta: [{ title: `${translateCurrent(pageName)} - OpenSEO` }] };
}

/** Re-applies the current route's page name after the locale changes. */
export function currentPageTitle() {
  return currentPageName
    ? `${translateCurrent(currentPageName)} - OpenSEO`
    : "OpenSEO";
}
