import { translateCurrent, useT } from "@/client/lib/i18n";
import type { ReactNode } from "react";
import {
  FunnelSimpleIcon,
  MagnifyingGlassIcon,
  MinusIcon,
  XIcon,
} from "@phosphor-icons/react";
import { cn } from "cn";
import { fmtInt } from "./format";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/client/components/ui/popover";

/**
 * The Filter button and the sheet it opens. The sheet edits a draft: `onOpen`
 * resets the draft and opens, `onClose` applies it and closes, so the table
 * under the sheet doesn't jump while you adjust. The button carries
 * `data-filter-trigger` for the page's "f" shortcut.
 */
export function FilterSheet({
  open,
  onOpen,
  onClose,
  active,
  disabled,
  className,
  children,
}: {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  /** How many filters are applied. */
  active: number;
  disabled?: boolean;
  /** An area class, for a sheet that uses that area's styles. */
  className?: string;
  children: ReactNode;
}) {
  const t = useT();
  return (
    <Popover open={open} onOpenChange={(next) => (next ? onOpen() : onClose())}>
      <PopoverTrigger
        disabled={disabled}
        render={
          <button
            type="button"
            className="o-btn o-btn-quiet o-sm"
            data-filter-trigger
          />
        }
      >
        <FunnelSimpleIcon aria-hidden />
        {active > 0 ? t("Edit filters") : t("Filter")}
        {active === 0 ? <span className="o-kbd">F</span> : null}
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={8}
        className={cn("o-filter-pop gap-0", className)}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}

/** An applied filter: click it to edit the filters, or its × to remove it. */
export function FilterChip({
  name,
  value,
  onEdit,
  onRemove,
  removeLabel,
}: {
  name?: string;
  value: ReactNode;
  onEdit: () => void;
  onRemove: () => void;
  /** The × button's accessible name. Defaults to "Remove <name> filter". */
  removeLabel?: string;
}) {
  const t = useT();
  return (
    <span className="o-chip">
      <button type="button" onClick={onEdit} title={t("Edit filters")}>
        {name ? <span className="o-k">{name}</span> : null}
        <span className="max-w-56 truncate">{value}</span>
      </button>
      <button
        type="button"
        className="o-x"
        aria-label={
          removeLabel ??
          t("Remove {arg0} filter", { arg0: name?.toLowerCase() })
        }
        onClick={onRemove}
      >
        <XIcon aria-hidden />
      </button>
    </span>
  );
}

type Terms = { include: string; exclude: string };

export function WordFilter({
  values,
  onChange,
  placeholders = {
    include: translateCurrent("audit, checker"),
    exclude: translateCurrent("jobs, free"),
  },
  shortLabels = false,
}: {
  values: Terms;
  onChange: (patch: Partial<Terms>) => void;
  placeholders?: Terms;
  shortLabels?: boolean;
}) {
  const t = useT();
  return (
    <div className="o-terms">
      <label>
        <span>{shortLabels ? t("Include") : t("Include words")}</span>
        <span className="o-field">
          <MagnifyingGlassIcon aria-hidden />
          <input
            value={values.include}
            placeholder={placeholders.include}
            aria-label={t("Include words, separated by commas")}
            onChange={(event) => onChange({ include: event.target.value })}
          />
        </span>
      </label>
      <label>
        <span>{shortLabels ? t("Exclude") : t("Exclude words")}</span>
        <span className="o-field">
          <MinusIcon aria-hidden />
          <input
            value={values.exclude}
            placeholder={placeholders.exclude}
            aria-label={t("Exclude words, separated by commas")}
            onChange={(event) => onChange({ exclude: event.target.value })}
          />
        </span>
      </label>
    </div>
  );
}

export function FilterActions({
  active,
  onClear,
  onApply,
  shown,
  total,
  noun,
  pendingLabel,
}: {
  active: boolean;
  onClear: () => void;
  onApply: () => void;
  shown: number | null | undefined;
  total: number;
  noun: string | { one: string; many: string };
  pendingLabel?: ReactNode;
}) {
  const t = useT();
  function resultLabel() {
    const many = typeof noun === "string" ? t(noun) : t(noun.many);
    if (shown == null) return pendingLabel ?? t("Show {arg0}", { arg0: many });
    if (shown === 0) return t("No {arg0} match", { arg0: many });
    if (shown === total) {
      const label =
        shown === 1 && typeof noun !== "string" ? t(noun.one) : many;
      return t("Show all {arg0} {arg1}", { arg0: fmtInt(shown), arg1: label });
    }
    return t("Show {arg0} of {arg1} {arg2}", {
      arg0: fmtInt(shown),
      arg1: fmtInt(total),
      arg2: many,
    });
  }

  return (
    <div className="o-filter-foot">
      <button
        type="button"
        className="o-btn o-btn-quiet o-sm"
        disabled={!active}
        onClick={onClear}
      >
        {t("Clear all")}
      </button>
      <button
        type="button"
        className="o-btn o-btn-primary o-sm"
        aria-live="polite"
        onClick={onApply}
      >
        {resultLabel()}
      </button>
    </div>
  );
}
