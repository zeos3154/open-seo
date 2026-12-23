import { translateCurrent, useT } from "@/client/lib/i18n";
import { shortDate } from "./positions";
import type { ReactNode } from "react";
import { ArrowDownIcon, ArrowUpIcon, SparkleIcon } from "@phosphor-icons/react";
import { isGoogleRedirect } from "@/shared/google-serp-url";
import type { RankTrackingDeviceResult } from "@/types/schemas/rank-tracking";
import {
  FEATURE_SHORT_LABELS,
  FEATURE_TOOLTIPS,
  toFullUrl,
  toPath,
} from "../RankTrackingTableParts";
import { bucketOf, movement, type Movement } from "./positions";

/**
 * A position as the table shows it. Three kinds of "no number" stay apart:
 * not checked yet, checked but not found, and a number.
 */
export function PositionValue({
  result,
}: {
  result: RankTrackingDeviceResult;
}) {
  const t = useT();
  if (!result.checkedAt) {
    return (
      <span className="rt-pos-note" title={t("Waiting for the first check")}>
        {t("Not checked")}
      </span>
    );
  }
  if (result.position === null) {
    return (
      <span
        className="rt-pos-note"
        title={t("Not found in the results checked on {arg0}", {
          arg0: shortDate(result.checkedAt),
        })}
      >
        {t("Not found")}
      </span>
    );
  }
  return (
    <span
      className="rt-pos"
      data-bucket={bucketOf(result.position)}
      title={t("Position {arg0} on {arg1}", {
        arg0: result.position,
        arg1: shortDate(result.checkedAt),
      })}
    >
      <i aria-hidden />
      {result.position}
    </span>
  );
}

function changeTitle(
  move: Movement,
  previous: number | null,
  since: string,
): string | undefined {
  switch (move.kind) {
    case "up":
      return translateCurrent("Up {arg0} from {arg1} since {arg2}", {
        arg0: move.by,
        arg1: previous,
        arg2: since,
      });
    case "down":
      return translateCurrent("Down {arg0} from {arg1} since {arg2}", {
        arg0: move.by,
        arg1: previous,
        arg2: since,
      });
    case "same":
      return translateCurrent("No change since {arg0}", { arg0: since });
    case "new":
      return translateCurrent("Not ranking {arg0}, ranking now", {
        arg0: since,
      });
    default:
      return undefined;
  }
}

/** The change since the comparison check. Up is a smaller number. */
export function ChangeValue({
  result,
  since,
}: {
  result: RankTrackingDeviceResult;
  /** "last week", "yesterday": read as "since last week". */
  since: string;
}) {
  const move = movement(result);
  return (
    <MoveBadge
      move={move}
      title={changeTitle(move, result.previousPosition, since)}
    />
  );
}

export function MoveBadge({ move, title }: { move: Movement; title?: string }) {
  const t = useT();
  switch (move.kind) {
    case "up":
      return (
        <span className="rt-move" data-dir="up" title={title}>
          <ArrowUpIcon aria-hidden />
          {move.by}
          <span className="o-sr">{t("up")}</span>
        </span>
      );
    case "down":
      return (
        <span className="rt-move" data-dir="down" title={title}>
          <ArrowDownIcon aria-hidden />
          {move.by}
          <span className="o-sr">{t("down")}</span>
        </span>
      );
    case "same":
      return (
        <span className="rt-move" data-dir="same" title={title}>
          –<span className="o-sr">{t("No change")}</span>
        </span>
      );
    case "new":
      return (
        <span className="rt-move rt-word" data-dir="up" title={title}>
          {t("New")}
        </span>
      );
    default:
      return null;
  }
}

/** The ranking page as a path on the tracked domain. */
export function RankingUrl({
  url,
  domain,
}: {
  url: string | null;
  domain: string;
}) {
  const t = useT();
  if (!url) return <span className="o-nil">–</span>;
  const href = toFullUrl(url, domain);
  // Until a run resolves them, Google's goto links have no useful path to show.
  const hidden = isGoogleRedirect(url);
  return (
    <a
      className="rt-url"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={hidden ? t("Google hid this page's address") : url}
      onClick={(event) => event.stopPropagation()}
    >
      {hidden ? t("View page") : toPath(url)}
    </a>
  );
}

export function SerpTags({ features }: { features: string[] }) {
  const notable = features.filter((feature) => feature in FEATURE_SHORT_LABELS);
  if (notable.length === 0) return null;
  return (
    <span className="rt-serp">
      {notable.map((feature) => (
        <span
          key={feature}
          className="rt-serp-tag"
          title={FEATURE_TOOLTIPS[feature] ?? feature}
        >
          {feature === "ai_overview" ? <SparkleIcon aria-hidden /> : null}
          {FEATURE_SHORT_LABELS[feature]}
        </span>
      ))}
    </span>
  );
}

export function ExternalTextLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      className="rt-link"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}

export const WHAT_CHANGED_URL =
  "https://openseo.so/blogs/state-of-rank-tracking-november-2026";
