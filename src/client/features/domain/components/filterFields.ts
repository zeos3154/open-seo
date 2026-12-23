import { translateCurrent } from "@/client/lib/i18n";
import { numberFormat } from "@/client/lib/intl";
import type {
  KeywordsFilterValues,
  PagesFilterValues,
} from "@/client/features/domain/types";
import { cpcRangeFormat, type Money } from "@/client/lib/money";
import type { RangeFilterDef, TextFilter } from "./DomainFilters";

/* The filters each table offers, in sheet order. */

// Top keywords
export const KEYWORD_TEXT_FILTERS: TextFilter<KeywordsFilterValues>[] = [
  {
    key: "include",
    get chip() {
      return translateCurrent("Includes");
    },
    get label() {
      return translateCurrent("Include terms");
    },
    get placeholder() {
      return translateCurrent("audit, checker, template");
    },
  },
  {
    key: "exclude",
    get chip() {
      return translateCurrent("Excludes");
    },
    get label() {
      return translateCurrent("Exclude terms");
    },
    get placeholder() {
      return translateCurrent("jobs, salary, course");
    },
    exclude: true,
  },
];

// Traffic, then Volume: the order the filter tests count Min and Max fields in.
// CPC bounds are in the user's currency.
export const keywordRangeFilters = (
  money: Money,
): RangeFilterDef<KeywordsFilterValues>[] => [
  {
    title: translateCurrent("Traffic"),
    chip: translateCurrent("Traffic"),
    min: "minTraffic",
    max: "maxTraffic",
    format: (n) =>
      numberFormat({ notation: "compact", maximumFractionDigits: 1 }).format(n),
    presets: [
      { label: "10+", min: "10", max: "" },
      { label: "100+", min: "100", max: "" },
      { label: translateCurrent("1K+"), min: "1000", max: "" },
    ],
  },
  {
    title: translateCurrent("Search volume"),
    chip: translateCurrent("Volume"),
    min: "minVol",
    max: "maxVol",
    format: (n) =>
      numberFormat({ notation: "compact", maximumFractionDigits: 1 }).format(n),
    presets: [
      { label: translateCurrent("Under 1K"), min: "", max: "999" },
      { label: "100+", min: "100", max: "" },
      { label: translateCurrent("1K+"), min: "1000", max: "" },
      { label: translateCurrent("10K+"), min: "10000", max: "" },
    ],
  },
  {
    title: translateCurrent("Rank"),
    chip: translateCurrent("Rank"),
    min: "minRank",
    max: "maxRank",
    format: (n) => String(n),
    presets: [
      { label: translateCurrent("Top 3"), min: "1", max: "3" },
      { label: translateCurrent("Top 10"), min: "1", max: "10" },
      { label: "11–20", min: "11", max: "20" },
      { label: "21+", min: "21", max: "" },
    ],
  },
  {
    title: translateCurrent("Keyword difficulty"),
    chip: translateCurrent("Difficulty"),
    min: "minKd",
    max: "maxKd",
    format: (n) => String(n),
    presets: [
      { label: translateCurrent("Easy"), min: "", max: "29" },
      { label: translateCurrent("Medium"), min: "30", max: "49" },
      { label: translateCurrent("Hard"), min: "50", max: "69" },
      { label: translateCurrent("Very hard"), min: "70", max: "" },
    ],
  },
  {
    title: translateCurrent("Cost per click"),
    chip: translateCurrent("CPC"),
    min: "minCpc",
    max: "maxCpc",
    ...cpcRangeFormat(money),
  },
];

// Top pages
export const PAGE_TEXT_FILTERS: TextFilter<PagesFilterValues>[] = [
  {
    key: "include",
    get chip() {
      return translateCurrent("Includes");
    },
    get label() {
      return translateCurrent("Include page terms");
    },
    get placeholder() {
      return translateCurrent("pricing, tools, guides");
    },
  },
  {
    key: "exclude",
    get chip() {
      return translateCurrent("Excludes");
    },
    get label() {
      return translateCurrent("Exclude page terms");
    },
    get placeholder() {
      return translateCurrent("blog, tag, archive");
    },
    exclude: true,
  },
];

// Traffic, then Keywords: the order the filter tests count Min and Max in.
export const PAGE_RANGE_FILTERS: RangeFilterDef<PagesFilterValues>[] = [
  {
    get title() {
      return translateCurrent("Traffic");
    },
    get chip() {
      return translateCurrent("Traffic");
    },
    min: "minTraffic",
    max: "maxTraffic",
    format: (n) =>
      numberFormat({ notation: "compact", maximumFractionDigits: 1 }).format(n),
    presets: [
      { label: "10+", min: "10", max: "" },
      { label: "100+", min: "100", max: "" },
      {
        get label() {
          return translateCurrent("1K+");
        },
        min: "1000",
        max: "",
      },
    ],
  },
  {
    get title() {
      return translateCurrent("Keywords");
    },
    get chip() {
      return translateCurrent("Keywords");
    },
    min: "minVol",
    max: "maxVol",
    format: (n) =>
      numberFormat({ notation: "compact", maximumFractionDigits: 1 }).format(n),
    presets: [
      { label: "5+", min: "5", max: "" },
      { label: "20+", min: "20", max: "" },
      { label: "100+", min: "100", max: "" },
    ],
  },
];
