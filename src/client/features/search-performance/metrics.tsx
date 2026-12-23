import { translateCurrent, useT } from "@/client/lib/i18n";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpIcon,
} from "@phosphor-icons/react";
import { fmtCompact } from "@/client/components/optic";
import { formatCount, formatCtr, formatPosition } from "./format";

export type MetricKey = "clicks" | "impressions" | "ctr" | "position";

export type Totals = Record<MetricKey, number>;

export type Metric = {
  key: MetricKey;
  label: string;
  /** For tight places: the chart's tooltip. */
  short: string;
  /** For the chart title: "Daily clicks", "Daily CTR". */
  noun: string;
  color: string;
  format: (value: number) => string;
  axis: (value: number) => string;
};

export const METRICS: Metric[] = [
  {
    key: "clicks",
    get label() {
      return translateCurrent("Clicks");
    },
    get short() {
      return translateCurrent("Clicks");
    },
    get noun() {
      return translateCurrent("clicks");
    },
    color: "var(--sp-clicks)",
    format: formatCount,
    axis: (value) => fmtCompact(value),
  },
  {
    key: "impressions",
    get label() {
      return translateCurrent("Impressions");
    },
    get short() {
      return translateCurrent("Impressions");
    },
    get noun() {
      return translateCurrent("impressions");
    },
    color: "var(--sp-impressions)",
    format: formatCount,
    axis: (value) => fmtCompact(value),
  },
  {
    key: "ctr",
    get label() {
      return translateCurrent("Click-through rate");
    },
    get short() {
      return translateCurrent("CTR");
    },
    get noun() {
      return translateCurrent("CTR");
    },
    color: "var(--sp-ctr)",
    format: formatCtr,
    axis: (value) => `${(value * 100).toFixed(value * 100 < 10 ? 1 : 0)}%`,
  },
  {
    key: "position",
    get label() {
      return translateCurrent("Average position");
    },
    get short() {
      return translateCurrent("Position");
    },
    get noun() {
      return translateCurrent("position");
    },
    color: "var(--sp-position)",
    format: formatPosition,
    axis: (value) => String(Math.round(value)),
  },
];

/** Without impressions there is no rate or position to speak of. */
export function hasValue(key: MetricKey, totals: Totals) {
  return (key !== "ctr" && key !== "position") || totals.impressions > 0;
}

export type Change = {
  /** The arrow: up is always better, so a position that fell points up. */
  better: boolean | null;
  text: string;
  title: string;
};

/**
 * The change against the previous period. Position is lower-is-better: a
 * drop from 8.4 to 6.1 reads "▲ 2.3", in the good colour. Null when there is
 * nothing to compare with.
 */
export function metricChange(
  key: MetricKey,
  totals: Totals,
  prevTotals: Totals,
): Change | null {
  const current = totals[key];
  const previous = prevTotals[key];
  if (!hasValue(key, totals) || !hasValue(key, prevTotals) || previous <= 0)
    return null;
  if (key === "position") {
    if (current <= 0) return null;
    const places = previous - current;
    const rounded = Math.abs(places).toFixed(1);
    if (rounded === "0.0")
      return {
        better: null,
        text: translateCurrent("Same"),
        title: translateCurrent(
          "Same average position as the previous period ({arg0})",
          { arg0: formatPosition(previous) },
        ),
      };
    return {
      better: places > 0,
      text: rounded,
      title: translateCurrent(
        places > 0
          ? "Up {arg0} places from {arg1}. Lower positions rank higher."
          : "Down {arg0} places from {arg1}. Lower positions rank higher.",
        { arg0: rounded, arg1: formatPosition(previous) },
      ),
    };
  }
  const percent = ((current - previous) / previous) * 100;
  const rounded = Math.abs(percent).toFixed(Math.abs(percent) < 10 ? 1 : 0);
  const was = METRICS.find((metric) => metric.key === key)?.format(previous);
  if (Number(rounded) === 0)
    return {
      better: null,
      text: "0%",
      title: translateCurrent("Same as the previous period ({arg0})", {
        arg0: was,
      }),
    };
  return {
    better: percent > 0,
    text: `${rounded}%`,
    title: translateCurrent(
      percent > 0
        ? "Up {arg0}% from {arg1} in the previous period"
        : "Down {arg0}% from {arg1} in the previous period",
      { arg0: rounded, arg1: was ?? "" },
    ),
  };
}

/** A change with its arrow, in the good or bad colour. */
export function Delta({ change }: { change: Change | null }) {
  if (!change) return null;
  const tone = change.better === null ? "flat" : change.better ? "good" : "bad";
  return (
    <span className="sp-delta" data-tone={tone} title={change.title}>
      {change.better === null ? null : change.better ? (
        <ArrowUpIcon aria-hidden />
      ) : (
        <ArrowDownIcon aria-hidden />
      )}
      <span className="o-sr">{change.title}</span>
      <span aria-hidden>{change.text}</span>
    </span>
  );
}

/** A change in clicks with its sign: +137, −21. */
export function ClickChange({ change }: { change: number | null }) {
  const t = useT();
  if (change === null)
    return (
      <span
        className="o-nil"
        title={t(
          "Not among the previous period's top rows, so its change is unknown",
        )}
      >
        –
      </span>
    );
  return (
    <span
      className="sp-num-change"
      data-tone={change === 0 ? "flat" : change > 0 ? "good" : "bad"}
    >
      {change === 0
        ? "0"
        : `${change > 0 ? "+" : "−"}${formatCount(Math.abs(change))}`}
    </span>
  );
}

/**
 * Position before and after: "8.4 → 6.1". The arrow takes the good colour
 * when the position number fell, because lower ranks higher.
 */
export function PositionMove({
  from,
  to,
}: {
  from: number | null;
  to: number | null;
}) {
  if (from === null && to === null) return <span className="o-nil">–</span>;
  const better =
    from === null || to === null || Math.abs(from - to) < 0.05
      ? null
      : to < from;
  const tone = better === null ? "flat" : better ? "good" : "bad";
  const title =
    from === null
      ? translateCurrent("New: now at {arg0}", {
          arg0: formatPosition(to ?? 0),
        })
      : to === null
        ? translateCurrent("Was at {arg0}, no impressions now", {
            arg0: formatPosition(from),
          })
        : better === null
          ? translateCurrent("Steady at {arg0}", {
              arg0: formatPosition(to),
            })
          : translateCurrent(
              better
                ? "Up from {arg0} to {arg1}"
                : "Down from {arg0} to {arg1}",
              {
                arg0: formatPosition(from),
                arg1: formatPosition(to),
              },
            );
  return (
    <span className="sp-move" data-tone={tone} title={title}>
      <span className="sp-was">
        {from === null ? translateCurrent("new") : formatPosition(from)}
      </span>
      <ArrowRightIcon aria-hidden />
      <span className="sp-now">{to === null ? "–" : formatPosition(to)}</span>
      <span className="o-sr">{title}</span>
    </span>
  );
}
