import { useT } from "@/client/lib/i18n";
import { WarningIcon } from "@phosphor-icons/react";

/**
 * Saved or linked filters that this scope can't send: the table shows
 * everything instead, and says why.
 */
export function OverBudgetNote({
  conditions,
  maxConditions,
}: {
  conditions: number;
  maxConditions: number;
}) {
  const t = useT();
  return (
    <p className="o-notice o-dom-budget-note" role="status">
      <WarningIcon aria-hidden />
      <span>
        {t("Your saved filters need")} {conditions}{" "}
        {t("conditions and this scope allows")} {maxConditions}
        {t(", so they aren't applied. Open Filters to trim them.")}
      </span>
    </p>
  );
}
