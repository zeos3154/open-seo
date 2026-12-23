import { collator as makeCollator } from "@/client/lib/intl";
import { useT } from "@/client/lib/i18n";
import { sort as sortBy } from "remeda";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { WarningIcon, MagnifyingGlassMinusIcon } from "@phosphor-icons/react";
import {
  DataGrid,
  fmtInt,
  Spinner,
  type GridColumn,
  type GridSort,
} from "@/client/components/optic";
import { DialogDescription, DialogTitle } from "@/client/components/ui/dialog";
import { isLabsLocationCode } from "@/client/features/keywords/locations";
import {
  getErrorCode,
  getStandardErrorMessage,
} from "@/client/lib/error-messages";
import { captureClientEvent } from "@/client/lib/posthog";
import { getDomainKeywordSuggestions } from "@/serverFunctions/domain";
import { addTrackingKeywords } from "@/serverFunctions/rank-tracking";
import { useMoreBelow } from "./useMoreBelow";

type Suggestion = {
  keyword: string;
  position: number | null;
  searchVolume: number | null;
  traffic: number | null;
};

const PRE_SELECT_COUNT = 20;

function sortSuggestions(rows: Suggestion[], sort: GridSort) {
  const sign = sort.dir === "asc" ? 1 : -1;
  const collator = makeCollator({ numeric: true });
  const value = (row: Suggestion) =>
    sort.field === "position"
      ? row.position
      : sort.field === "searchVolume"
        ? row.searchVolume
        : row.traffic;
  return sortBy(rows, (a, b) => {
    if (sort.field === "keyword")
      return sign * collator.compare(a.keyword, b.keyword);
    const av = value(a);
    const bv = value(b);
    if (av === null && bv === null) return 0;
    if (av === null) return 1;
    if (bv === null) return -1;
    return sign * (av - bv);
  });
}

/**
 * After a domain is added: the keywords it already ranks for, the top 20 by
 * traffic picked, so most people only need to press one button.
 */
export function SuggestionStep({
  configId,
  projectId,
  domain,
  locationCode,
  onDone,
  onClose,
}: {
  configId: string;
  projectId: string;
  domain: string;
  locationCode: number;
  onDone: (configId: string) => void;
  onClose: () => void;
}) {
  const t = useT();
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [initialized, setInitialized] = useState(false);
  const [sort, setSort] = useState<GridSort>({ field: "traffic", dir: "desc" });

  // Ranked-keyword suggestions are Labs-backed; countries served from Google
  // Ads keyword data (e.g. Iceland) have no ranking data to suggest from.
  // The tracker's language is deliberately not sent: the server resolves a
  // Labs-served language for this country.
  const labsSupported = isLabsLocationCode(locationCode);
  const suggestionsQuery = useQuery({
    queryKey: ["domainKeywordSuggestions", projectId, domain, locationCode],
    queryFn: () =>
      getDomainKeywordSuggestions({
        data: { projectId, domain, locationCode },
      }),
    enabled: labsSupported,
  });
  const data = useMemo(
    () => suggestionsQuery.data ?? [],
    [suggestionsQuery.data],
  );
  const rows = useMemo(() => sortSuggestions(data, sort), [data, sort]);

  // Pick the top 20 by traffic once the list arrives.
  useEffect(() => {
    if (initialized || data.length === 0) return;
    const top = sortBy(data, (a, b) => (b.traffic ?? 0) - (a.traffic ?? 0))
      .slice(0, PRE_SELECT_COUNT)
      .map((row) => row.keyword);
    setSelected(new Set(top));
    setInitialized(true);
  }, [data, initialized]);

  const addMutation = useMutation({
    mutationFn: (keywords: string[]) =>
      addTrackingKeywords({ data: { projectId, configId, keywords } }),
    onError: (error) => {
      captureClientEvent("rank_tracking:keyword_suggestions_save", {
        outcome: "error",
        error_code: getErrorCode(error) ?? "UNKNOWN",
      });
    },
    onSuccess: (result) => {
      captureClientEvent("rank_tracking:keyword_suggestions_save", {
        outcome: "success",
      });
      toast.success(
        t("Added {arg0} keywords for tracking", { arg0: result.added }),
      );
      onDone(configId);
    },
  });
  const { ref: scrollRef, more } = useMoreBelow<HTMLDivElement>(rows.length);
  const save = () => {
    const keywords = rows
      .filter((row) => selected.has(row.keyword))
      .map((row) => row.keyword);
    if (keywords.length > 0) addMutation.mutate(keywords);
  };

  if (!labsSupported) {
    return (
      <StepMessage
        title={t("Add keywords by hand")}
        icon={<MagnifyingGlassMinusIcon aria-hidden />}
        action={
          <button
            type="button"
            className="o-btn o-btn-primary"
            onClick={onClose}
          >
            {t("Continue")}
          </button>
        }
      >
        {t(
          "Keyword suggestions aren't available for this country. Continue, then add the keywords you want to track.",
        )}
      </StepMessage>
    );
  }
  if (suggestionsQuery.isPending) {
    return (
      <>
        <Head title={t("Finding the keywords you rank for")} />
        <div className="rt-step-wait" role="status">
          <Spinner />
          <span>
            {t("Looking up where")} {domain} {t("ranks today")}
            <span className="rt-dim">{t("· usually a few seconds")}</span>
          </span>
        </div>
      </>
    );
  }
  if (suggestionsQuery.isError) {
    return (
      <StepMessage
        title={t("Couldn't fetch keyword suggestions")}
        tone="bad"
        icon={<WarningIcon aria-hidden />}
        action={
          <button
            type="button"
            className="o-btn o-btn-primary"
            onClick={onClose}
          >
            {t("Skip")}
          </button>
        }
      >
        {t("Skip this step and add keywords by hand from the tracker.")}
      </StepMessage>
    );
  }
  if (data.length === 0) {
    return (
      <StepMessage
        title={t("No rankings found")}
        icon={<MagnifyingGlassMinusIcon aria-hidden />}
        action={
          <button
            type="button"
            className="o-btn o-btn-primary"
            onClick={onClose}
          >
            {t("Continue")}
          </button>
        }
      >
        {t("We couldn't find keywords")} {domain}{" "}
        {t("ranks for yet. Continue, then add the keywords you want to track.")}
      </StepMessage>
    );
  }

  const columns: GridColumn<Suggestion>[] = [
    {
      id: "keyword",
      header: t("Keyword"),
      width: "minmax(200px, 1fr)",
      sortable: true,
      cell: (row) => (
        <span className="rt-kw">
          <span className="rt-kw-text" title={row.keyword}>
            {row.keyword}
          </span>
        </span>
      ),
    },
    {
      id: "position",
      header: t("Position"),
      width: "92px",
      align: "end",
      sortable: true,
      cell: (row) =>
        row.position == null ? <span className="o-nil">–</span> : row.position,
    },
    {
      id: "searchVolume",
      header: t("Volume"),
      width: "96px",
      align: "end",
      sortable: true,
      help: t("Monthly searches"),
      cell: (row) =>
        row.searchVolume == null ? (
          <span className="o-nil">–</span>
        ) : (
          fmtInt(row.searchVolume)
        ),
    },
    {
      id: "traffic",
      header: t("Traffic"),
      width: "96px",
      align: "end",
      sortable: true,
      help: t("Estimated monthly visits from this keyword"),
      cell: (row) =>
        row.traffic == null ? (
          <span className="o-nil">–</span>
        ) : (
          fmtInt(Math.round(row.traffic))
        ),
    },
  ];

  return (
    <>
      <Head
        title={t("Choose keywords to track")}
        description={t(
          "{arg0} ranks for {arg1} {arg2}. The {arg3} that bring the most traffic are picked.",
          {
            arg0: domain,
            arg1: fmtInt(data.length),
            arg2: t(data.length === 1 ? "keyword" : "keywords"),
            arg3: Math.min(PRE_SELECT_COUNT, data.length),
          },
        )}
      />
      <div
        ref={scrollRef}
        className="rt-suggest"
        data-more={more ? "" : undefined}
      >
        <DataGrid
          label={t("Keyword suggestions")}
          columns={columns}
          rows={rows}
          getRowId={(row) => row.keyword}
          sort={sort}
          onSort={(field) =>
            setSort((current) =>
              current.field === field
                ? { field, dir: current.dir === "asc" ? "desc" : "asc" }
                : {
                    field,
                    dir:
                      field === "keyword" || field === "position"
                        ? "asc"
                        : "desc",
                  },
            )
          }
          selection={{ selected, onChange: setSelected }}
          onRowOpen={(row) => {
            const next = new Set(selected);
            if (next.has(row.keyword)) next.delete(row.keyword);
            else next.add(row.keyword);
            setSelected(next);
          }}
        />
      </div>
      {addMutation.isError ? (
        <p className="rt-hint rt-step-error" data-tone="bad" role="alert">
          {getStandardErrorMessage(
            addMutation.error,
            t("Couldn't save these keywords."),
          )}{" "}
          <button type="button" className="rt-link" onClick={save}>
            {t("Try again")}
          </button>
        </p>
      ) : null}
      <footer className="rt-form-foot rt-step-foot">
        <span className="rt-step-count">
          {fmtInt(selected.size)} {t("of")} {fmtInt(data.length)}{" "}
          {t("selected")}
        </span>
        <button type="button" className="o-btn o-btn-quiet" onClick={onClose}>
          {t("Skip")}
        </button>
        <button
          type="button"
          className="o-btn o-btn-primary"
          disabled={selected.size === 0 || addMutation.isPending}
          onClick={save}
        >
          {addMutation.isPending ? <Spinner size="xs" /> : null}
          {selected.size === 1
            ? t("Track 1 keyword")
            : t("Track {arg0} keywords", { arg0: fmtInt(selected.size) })}
        </button>
      </footer>
    </>
  );
}

function Head({ title, description }: { title: string; description?: string }) {
  return (
    <header className="rt-form-head">
      <DialogTitle>{title}</DialogTitle>
      {description ? (
        <DialogDescription className="o-dialog-body">
          {description}
        </DialogDescription>
      ) : null}
    </header>
  );
}

function StepMessage({
  title,
  tone,
  icon,
  action,
  children,
}: {
  title: string;
  tone?: "bad";
  icon: ReactNode;
  action: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="o-msg rt-step-msg">
      <span className={tone === "bad" ? "o-ic o-bad" : "o-ic"}>{icon}</span>
      <DialogTitle render={<h3 />}>{title}</DialogTitle>
      <DialogDescription render={<p />}>{children}</DialogDescription>
      <div className="o-actions">{action}</div>
    </div>
  );
}
