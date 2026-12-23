import { translateCurrent, useT } from "@/client/lib/i18n";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";

enum DateRange {
  Custom = "custom",
  Last7Days = "last_7_days",
  Last28Days = "last_28_days",
  Last3Months = "last_3_months",
  Last6Months = "last_6_months",
  Last12Months = "last_12_months",
  Last16Months = "last_16_months",
}

const LABELS: Record<DateRange, string> = {
  get [DateRange.Custom]() {
    return translateCurrent("Custom range");
  },
  get [DateRange.Last7Days]() {
    return translateCurrent("Last 7 days");
  },
  get [DateRange.Last28Days]() {
    return translateCurrent("Last 28 days");
  },
  get [DateRange.Last3Months]() {
    return translateCurrent("Last 3 months");
  },
  get [DateRange.Last6Months]() {
    return translateCurrent("Last 6 months");
  },
  get [DateRange.Last12Months]() {
    return translateCurrent("Last 12 months");
  },
  get [DateRange.Last16Months]() {
    return translateCurrent("Last 16 months");
  },
};

export function SearchConsoleDateRange({
  input,
  disabled,
  onChange,
}: {
  input: Record<string, unknown>;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const t = useT();
  return (
    <Select
      items={LABELS}
      value={
        input.startDate && input.endDate
          ? DateRange.Custom
          : typeof input.dateRange === "string"
            ? input.dateRange
            : DateRange.Last28Days
      }
      disabled={disabled}
      onValueChange={(value) => {
        if (value != null) onChange(value);
      }}
    >
      <SelectTrigger aria-label={t("Date range")} className="w-44 bg-card pr-3">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.values(DateRange).map((value) => (
          <SelectItem
            key={value}
            value={value}
            disabled={value === DateRange.Custom}
          >
            {LABELS[value]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
