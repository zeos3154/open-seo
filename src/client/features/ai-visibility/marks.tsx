import { translateCurrent, useT } from "@/client/lib/i18n";
export { useWidth } from "@/client/hooks/useWidth";
import { XIcon } from "@phosphor-icons/react";
import { cn } from "cn";
import {
  AI_ENGINE_LABELS,
  aiNoAnswerLabel,
  type AiEngine,
  type AiObservationRow,
} from "@/shared/ai-visibility";
import { EngineIcon } from "./EngineIcon";

/** What one AI model's answer did for the brand, as one mark. */
export type AnswerResult =
  | "mentioned-cited"
  | "mentioned"
  | "cited"
  | "absent"
  | "no-answer"
  | "failed"
  | "pending"
  | "none";

export function answerResult(
  row: AiObservationRow | undefined,
  domain?: string,
): AnswerResult {
  if (!row) return "none";
  if (row.status === "failed") return "failed";
  if (row.status === "pending") return "pending";
  if (row.answerStatus !== "answered") return "no-answer";
  const brand = row.brands.find((item) =>
    domain ? item.domain === domain : item.own,
  );
  if (brand?.mentioned && brand.cited) return "mentioned-cited";
  if (brand?.mentioned) return "mentioned";
  if (brand?.cited) return "cited";
  return "absent";
}

export function answerResultLabel(engine: AiEngine, result: AnswerResult) {
  switch (result) {
    case "mentioned-cited":
      return translateCurrent("Mentioned and cited");
    case "mentioned":
      return translateCurrent("Mentioned, not cited");
    case "cited":
      return translateCurrent("Cited, not mentioned");
    case "absent":
      return translateCurrent("Not mentioned");
    case "no-answer":
      return aiNoAnswerLabel(engine);
    case "failed":
      return translateCurrent("Collection failed");
    case "pending":
      return translateCurrent("Collecting");
    case "none":
      return translateCurrent("Not collected");
  }
}

/**
 * One answer's result as a small mark: a filled dot when the brand is named,
 * a ring around it when the brand's site is also cited, an empty ring when it
 * isn't named, a dash when the model gave no answer. An answer still being
 * collected is a small quiet dot that fills in when it lands: the head's meter
 * is the run's one progress sign, so cells carry no spinners.
 */
export function ResultMark({ result }: { result: AnswerResult }) {
  if (result === "failed")
    return (
      <span className="av-mark" data-r="failed" aria-hidden>
        <XIcon />
      </span>
    );
  return <span className="av-mark" data-r={result} aria-hidden />;
}

/** The marks' key, for a table footer. */
export function ResultLegend() {
  const t = useT();
  const items: [AnswerResult, string][] = [
    ["mentioned-cited", t("Mentioned and cited")],
    ["mentioned", t("Mentioned")],
    ["absent", t("Not mentioned")],
    ["no-answer", t("No answer")],
  ];
  return (
    <span className="av-legend">
      {items.map(([result, label]) => (
        <span key={result}>
          <ResultMark result={result} />
          {label}
        </span>
      ))}
    </span>
  );
}

export function EngineMark({
  engine,
  className,
}: {
  engine: AiEngine;
  className?: string;
}) {
  return (
    <EngineIcon
      engine={engine}
      className={cn("av-engine-ic", className)}
      aria-hidden="true"
    />
  );
}

export function EngineName({ engine }: { engine: AiEngine }) {
  return (
    <span className="av-engine">
      <EngineMark engine={engine} />
      <span>{AI_ENGINE_LABELS[engine]}</span>
    </span>
  );
}

/** 0–100, rounded, or a dash when nothing is eligible. */
export function pct(count: number, of: number) {
  return of ? Math.round((count / of) * 100) : null;
}

export function Pct({
  value,
  title,
}: {
  value: number | null;
  title?: string;
}) {
  return value == null ? (
    <span className="o-nil" title={title}>
      –
    </span>
  ) : (
    <span title={title}>{value}%</span>
  );
}

/** A change in percentage points, coloured by direction. */
export function Delta({
  change,
  short = false,
}: {
  change: number | null;
  /** Leave off the unit where a heading already names it. */
  short?: boolean;
}) {
  const t = useT();
  if (change == null) return null;
  const rounded = Math.round(change * 10) / 10;
  const dir = rounded > 0 ? "up" : rounded < 0 ? "down" : "flat";
  return (
    <span
      className="av-delta"
      data-dir={dir}
      title={t("{arg0} {arg1} percentage points on the period before", {
        arg0:
          dir === "down" ? t("Down") : dir === "up" ? t("Up") : t("No change"),
        arg1: Math.abs(rounded).toFixed(1),
      })}
    >
      {dir === "up" ? "+" : dir === "down" ? "−" : "±"}
      {Math.abs(rounded).toFixed(1)}
      {short ? null : <small>{t("pts")}</small>}
    </span>
  );
}
