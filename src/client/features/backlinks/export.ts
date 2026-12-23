import { translateCurrent } from "@/client/lib/i18n";
import type { CsvValue } from "@/client/lib/csv";
import type {
  BacklinksSearchState,
  BacklinksTabRows,
} from "./backlinksPageTypes";

/** Builds the export table for the active tab, matching the on-screen table. */
export function buildBacklinksTabExport(args: {
  tab: BacklinksSearchState["tab"];
  rows: BacklinksTabRows;
}): { headers: string[]; rows: CsvValue[][] } {
  const { tab, rows } = args;

  if (tab === "backlinks") {
    return {
      headers: [
        "Domain",
        translateCurrent("Source URL"),
        translateCurrent("Target URL"),
        "Anchor",
        "Type",
        translateCurrent("Dofollow"),
        translateCurrent("Rel Attributes"),
        translateCurrent("Domain Rank"),
        translateCurrent("Source Page Rank"),
        translateCurrent("Target Rank"),
        translateCurrent("Spam Score"),
        translateCurrent("First Seen"),
        translateCurrent("Last Seen"),
        "Lost",
        "Broken",
        translateCurrent("Links Count"),
      ],
      rows: rows.backlinks.map((row) => [
        row.domainFrom,
        row.urlFrom,
        row.urlTo,
        row.anchor,
        row.itemType,
        row.isDofollow,
        row.relAttributes.join(", "),
        row.domainFromRank,
        row.pageFromRank,
        row.rank,
        row.spamScore,
        row.firstSeen,
        row.lastSeen,
        row.isLost,
        row.isBroken,
        row.linksCount,
      ]),
    };
  }

  if (tab === "domains") {
    return {
      headers: [
        "Domain",
        translateCurrent("Backlinks"),
        translateCurrent("Referring Pages"),
        "Rank",
        translateCurrent("Spam Score"),
        translateCurrent("First Seen"),
        translateCurrent("Broken Backlinks"),
        translateCurrent("Broken Pages"),
      ],
      rows: rows.referringDomains.map((row) => [
        row.domain,
        row.backlinks,
        row.referringPages,
        row.rank,
        row.spamScore,
        row.firstSeen,
        row.brokenBacklinks,
        row.brokenPages,
      ]),
    };
  }

  return {
    headers: [
      "Page",
      translateCurrent("Backlinks"),
      translateCurrent("Referring Domains"),
      "Rank",
      translateCurrent("Broken Backlinks"),
    ],
    rows: rows.topPages.map((row) => [
      row.page,
      row.backlinks,
      row.referringDomains,
      row.rank,
      row.brokenBacklinks,
    ]),
  };
}

export function buildBacklinksTabFilename(
  tab: BacklinksSearchState["tab"],
  target: string,
) {
  const tabPrefix =
    tab === "backlinks"
      ? "backlinks"
      : tab === "domains"
        ? "referring-domains"
        : "top-pages";
  const normalizedTarget = target
    .toLowerCase()
    .trim()
    .replace(/https?:\/\//g, "")
    .replace(/[^a-z0-9.-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return `backlinks-${tabPrefix}${normalizedTarget ? `-${normalizedTarget}` : ""}`;
}
