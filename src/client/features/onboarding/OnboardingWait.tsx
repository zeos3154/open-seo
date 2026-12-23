import { useT } from "@/client/lib/i18n";
import { Spinner } from "@/client/components/optic";

/** "Checking…" while a step loads what it needs. */
export function OnboardingWait() {
  const t = useT();
  return (
    <p className="o-ob-wait">
      <Spinner size="xs" label={t("Checking…")} />
      <span aria-hidden>{t("Checking…")}</span>
    </p>
  );
}
