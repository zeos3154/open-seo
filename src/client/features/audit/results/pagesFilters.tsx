import { translateCurrent, useT } from "@/client/lib/i18n";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAuditPages } from "@/serverFunctions/audit";
import {
  EMPTY_PAGES_FILTERS,
  toPagesQuery,
  type PagesFilters,
} from "@/client/features/audit/results/AuditResultsTableFilterLogic";
import type { AuditRef } from "@/client/features/audit/results/issueData";
import {
  AuditFilterSheet,
  ChoiceGroup,
  NumberRange,
  type FilterChip,
} from "@/client/features/audit/results/filterParts";

const STATUS_CHOICES = [
  {
    value: "all",
    get label() {
      return translateCurrent("Any");
    },
  },
  {
    value: "ok",
    get label() {
      return translateCurrent("2xx");
    },
  },
  {
    value: "redirect",
    get label() {
      return translateCurrent("3xx");
    },
  },
  {
    value: "error",
    get label() {
      return translateCurrent("4xx and 5xx");
    },
  },
  {
    value: "missing",
    get label() {
      return translateCurrent("No status");
    },
  },
] as const;

const FETCH_CHOICES = [
  {
    value: "all",
    get label() {
      return translateCurrent("Any");
    },
  },
  {
    value: "ok",
    get label() {
      return translateCurrent("Read");
    },
  },
  {
    value: "error",
    get label() {
      return translateCurrent("Failed");
    },
  },
  {
    value: "blocked",
    get label() {
      return translateCurrent("Blocked");
    },
  },
  {
    value: "rate_limited",
    get label() {
      return translateCurrent("Rate limited");
    },
  },
] as const;

const ALT_CHOICES = [
  {
    value: "all",
    get label() {
      return translateCurrent("Any");
    },
  },
  {
    value: "yes",
    get label() {
      return translateCurrent("Missing alt text");
    },
  },
  {
    value: "no",
    get label() {
      return translateCurrent("All have alt text");
    },
  },
] as const;

function labelOf<T extends string>(
  choices: readonly { value: T; label: string }[],
  value: T,
) {
  return choices.find((choice) => choice.value === value)?.label ?? value;
}

function rangeLabel(min: string, max: string, unit: string) {
  if (min && max) return `${min}–${max}${unit}`;
  if (min) return `${min}${unit}+`;
  return translateCurrent("up to {arg0}{arg1}", { arg0: max, arg1: unit });
}

export function chipsFor(
  filters: PagesFilters,
  set: (patch: Partial<PagesFilters>) => void,
): FilterChip[] {
  const chips: FilterChip[] = [];
  if (filters.status !== "all")
    chips.push({
      id: "status",
      name: "Status",
      value: labelOf(STATUS_CHOICES, filters.status),
      clear: () => set({ status: "all" }),
    });
  if (filters.fetchClass !== "all")
    chips.push({
      id: "fetch",
      name: "Crawl",
      value: labelOf(FETCH_CHOICES, filters.fetchClass),
      clear: () => set({ fetchClass: "all" }),
    });
  if (filters.missingAlt !== "all")
    chips.push({
      id: "alt",
      name: "Images",
      value: labelOf(ALT_CHOICES, filters.missingAlt),
      clear: () => set({ missingAlt: "all" }),
    });
  if (filters.minWords || filters.maxWords)
    chips.push({
      id: "words",
      name: "Words",
      value: rangeLabel(filters.minWords, filters.maxWords, ""),
      clear: () => set({ minWords: "", maxWords: "" }),
    });
  if (filters.minResponseMs || filters.maxResponseMs)
    chips.push({
      id: "speed",
      name: "Response",
      value: rangeLabel(filters.minResponseMs, filters.maxResponseMs, " ms"),
      clear: () => set({ minResponseMs: "", maxResponseMs: "" }),
    });
  return chips;
}

export function PagesFilterSheet({
  auditRef,
  filters,
  hasChips,
  totalCount,
  onApply,
}: {
  auditRef: AuditRef;
  filters: PagesFilters;
  hasChips: boolean;
  totalCount: number;
  onApply: (filters: PagesFilters) => void;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  // The sheet edits a draft; the table changes when it closes.
  const [draft, setDraft] = useState(filters);
  const set = (patch: Partial<PagesFilters>) =>
    setDraft((current) => ({ ...current, ...patch }));
  const countQuery = useQuery({
    queryKey: ["audit-pages-count", auditRef, draft],
    enabled: open,
    placeholderData: keepPreviousData,
    queryFn: async () =>
      (
        await getAuditPages({
          data: { ...auditRef, ...toPagesQuery(draft), page: 1, pageSize: 1 },
        })
      ).totalCount,
  });
  const shown = countQuery.data;
  const draftChips = chipsFor(draft, set).length;

  return (
    <AuditFilterSheet
      title={t("pages")}
      noun={t("pages")}
      open={open}
      hasChips={hasChips}
      active={draftChips > 0}
      shown={shown}
      total={totalCount}
      onOpen={() => {
        setDraft(filters);
        setOpen(true);
      }}
      onApply={() => {
        onApply(draft);
        setOpen(false);
      }}
      onClear={() => setDraft({ ...EMPTY_PAGES_FILTERS, query: draft.query })}
    >
      <ChoiceGroup
        title={t("Status")}
        choices={STATUS_CHOICES}
        value={draft.status}
        onChange={(status) => set({ status })}
      />
      <ChoiceGroup
        title={t("Crawl result")}
        choices={FETCH_CHOICES}
        value={draft.fetchClass}
        onChange={(fetchClass) => set({ fetchClass })}
      />
      <ChoiceGroup
        title={t("Images")}
        choices={ALT_CHOICES}
        value={draft.missingAlt}
        onChange={(missingAlt) => set({ missingAlt })}
      />
      <NumberRange
        title={t("Words")}
        min={draft.minWords}
        max={draft.maxWords}
        onChange={(minWords, maxWords) => set({ minWords, maxWords })}
      />
      <NumberRange
        title={t("Response time")}
        unit="ms"
        min={draft.minResponseMs}
        max={draft.maxResponseMs}
        onChange={(minResponseMs, maxResponseMs) =>
          set({ minResponseMs, maxResponseMs })
        }
      />
    </AuditFilterSheet>
  );
}

const GHOST = [44, 30, 52, 38, 48, 34];

export function PagesGhost() {
  const t = useT();
  return (
    <div
      className="o-tbl o-skeleton o-pages-ghost"
      aria-busy
      aria-label={t("Loading pages")}
    >
      {GHOST.map((width, index) => (
        <div key={index} className="o-row" aria-hidden>
          <span className="o-cell">
            <span className="o-ghost" style={{ width: `${width}%` }} />
          </span>
          <span className="o-cell">
            <span className="o-ghost" style={{ width: 34, height: 14 }} />
          </span>
          <span className="o-cell">
            <span className="o-ghost" style={{ width: `${width + 20}%` }} />
          </span>
          <span className="o-cell">
            <span
              className="o-ghost"
              style={{ width: 40, marginLeft: "auto" }}
            />
          </span>
        </div>
      ))}
    </div>
  );
}
