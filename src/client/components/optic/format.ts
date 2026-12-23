import type { CSSProperties } from "react";
import { numberFormat } from "@/client/lib/intl";

export function fmtInt(value: number | null | undefined) {
  return value == null ? "–" : numberFormat().format(value);
}

/** Compact counts for tight places: 8.1K, 1.2M. */
export function fmtCompact(value: number | null | undefined) {
  return value == null
    ? "–"
    : numberFormat({ notation: "compact", maximumFractionDigits: 1 }).format(
        value,
      );
}

export function fmtDecimal(value: number | null | undefined) {
  return value == null ? "–" : value.toFixed(2);
}

/** Inline custom properties, typed so React accepts them. */
export function cssVars(
  values: CSSProperties & Record<`--${string}`, string>,
): CSSProperties {
  return values;
}
