import { useT } from "@/client/lib/i18n";
import { WarningIcon } from "@phosphor-icons/react";
import { ConfirmAction, fmtInt } from "@/client/components/optic";

/** Confirms deleting the selected keywords; a failure shows inside it. */
export function DeleteSavedKeywordsModal({
  selectedCount,
  isPending,
  error,
  onClose,
  onConfirm,
}: {
  selectedCount: number;
  isPending: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const t = useT();
  const noun = t(selectedCount === 1 ? "keyword" : "keywords");
  return (
    <ConfirmAction
      title={t("Delete {arg0} {arg1}?", {
        arg0: fmtInt(selectedCount),
        arg1: noun,
      })}
      confirmLabel={t("Delete {arg0} {arg1}", {
        arg0: fmtInt(selectedCount),
        arg1: noun,
      })}
      pending={isPending}
      onClose={onClose}
      onConfirm={onConfirm}
      extra={
        error ? (
          <div className="o-error-strip" role="alert">
            <WarningIcon aria-hidden />
            <span>{error}</span>
          </div>
        ) : null
      }
    >
      {selectedCount === 1 ? t("It leaves") : t("They leave")}{" "}
      {t("this project’s saved keywords, along with")}{" "}
      {t(selectedCount === 1 ? "its" : "their")} {t("tags. You can save")}{" "}
      {t(selectedCount === 1 ? "it" : "them")}{" "}
      {t("again from Keyword Research.")}
    </ConfirmAction>
  );
}
