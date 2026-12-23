import { useT } from "@/client/lib/i18n";
import { useId, type ComponentProps, type ReactNode } from "react";
import { FunnelSimpleIcon, XIcon } from "@phosphor-icons/react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/client/components/ui/popover";
import { FilterActions } from "@/client/components/optic";

export function AuditFilterSheet({
  title,
  open,
  hasChips,
  onOpen,
  children,
  ...actions
}: ComponentProps<typeof FilterActions> & {
  title: string;
  open: boolean;
  hasChips: boolean;
  onOpen: () => void;
  children: ReactNode;
}) {
  const t = useT();
  function handleOpenChange(next: boolean) {
    if (!next) return actions.onApply();
    // Bring the table up first, so the sheet opens under its button.
    document
      .querySelector(".o-area-audit .o-report")
      ?.scrollIntoView({ block: "start", behavior: "instant" });
    onOpen();
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <button
            type="button"
            className="o-btn o-btn-quiet o-sm"
            data-filter-trigger
          />
        }
      >
        <FunnelSimpleIcon aria-hidden />
        {hasChips ? t("Edit filters") : t("Filter")}
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={8}
        className="o-pop o-area-audit-pop o-sheet gap-0"
      >
        <div className="o-pop-h">
          <b>
            {t("Filter")} {title}
          </b>
          <span>{t("Applies when you close")}</span>
        </div>
        <div className="o-sheet-body">{children}</div>
        <FilterActions {...actions} />
      </PopoverContent>
    </Popover>
  );
}

export function ChoiceGroup<T extends string>({
  title,
  choices,
  value,
  onChange,
}: {
  title: string;
  choices: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <div className="o-fgroup">
      <div className="o-fgroup-h">
        <b id={id}>{title}</b>
      </div>
      <div className="o-presets" role="radiogroup" aria-labelledby={id}>
        {choices.map((choice) => (
          <button
            key={choice.value}
            type="button"
            role="radio"
            className="o-preset"
            aria-checked={value === choice.value}
            onClick={() => onChange(choice.value)}
          >
            {choice.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const clean = (value: string) => value.replace(/[^\d.]/g, "");

export function NumberRange({
  title,
  unit,
  min,
  max,
  step,
  onChange,
}: {
  title: string;
  unit?: string;
  min: string;
  max: string;
  step?: string;
  onChange: (min: string, max: string) => void;
}) {
  const t = useT();
  const id = useId();
  return (
    <div className="o-fgroup">
      <div className="o-fgroup-h">
        <b id={id}>{title}</b>
        {min || max ? (
          <button type="button" onClick={() => onChange("", "")}>
            {t("Clear")}
          </button>
        ) : null}
      </div>
      <div className="o-range-pair" role="group" aria-labelledby={id}>
        <label className="o-field">
          <input
            inputMode="decimal"
            step={step}
            value={min}
            placeholder={t("Min")}
            aria-label={t("{arg0}, at least", { arg0: title })}
            onChange={(event) => onChange(clean(event.target.value), max)}
          />
          {unit ? <span className="o-unit">{unit}</span> : null}
        </label>
        <span className="o-to" aria-hidden>
          {t("to")}
        </span>
        <label className="o-field">
          <input
            inputMode="decimal"
            step={step}
            value={max}
            placeholder={t("Max")}
            aria-label={t("{arg0}, at most", { arg0: title })}
            onChange={(event) => onChange(min, clean(event.target.value))}
          />
          {unit ? <span className="o-unit">{unit}</span> : null}
        </label>
      </div>
    </div>
  );
}

export type FilterChip = {
  id: string;
  name: string;
  value: string;
  clear: () => void;
};

export function FilterChips({ chips }: { chips: FilterChip[] }) {
  const t = useT();
  if (chips.length === 0) return null;
  return (
    <div className="o-filters">
      {chips.map((chip) => (
        <span key={chip.id} className="o-chip">
          <button
            type="button"
            title={t("Edit filters")}
            onClick={() =>
              document
                .querySelector<HTMLButtonElement>(
                  ".o-area-audit [data-filter-trigger]",
                )
                ?.click()
            }
          >
            <span className="o-k">{chip.name}</span>
            <span className="max-w-48 truncate">{chip.value}</span>
          </button>
          <button
            type="button"
            className="o-x"
            aria-label={t("Remove {arg0} filter", {
              arg0: chip.name.toLowerCase(),
            })}
            onClick={chip.clear}
          >
            <XIcon aria-hidden />
          </button>
        </span>
      ))}
    </div>
  );
}
