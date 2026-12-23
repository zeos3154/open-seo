import { translateCurrent } from "@/client/lib/i18n";
import { dateFormat } from "@/client/lib/intl";
export function localDate(value: Date) {
  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, "0"),
    String(value.getDate()).padStart(2, "0"),
  ].join("-");
}

/** "Nov 29, 9:22 AM", with the year when it isn't this year. */
export function aiDate(value: string | null) {
  if (!value) return "–";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return translateCurrent("Unavailable");
  return date.getFullYear() === new Date().getFullYear()
    ? dateFormat({
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(date)
    : dateFormat({
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(date);
}

/** "Nov 29" */
export function aiDay(value: string | number) {
  return dateFormat({ month: "short", day: "numeric" }).format(new Date(value));
}
