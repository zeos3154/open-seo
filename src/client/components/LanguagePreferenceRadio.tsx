import { TranslateIcon } from "@phosphor-icons/react";
import { Seg } from "@/client/components/optic";
import {
  LOCALE_OPTIONS,
  setLocale,
  useLocale,
  useT,
  type Locale,
} from "@/client/lib/i18n";

/** English / 简体中文 segmented radio, styled like the theme radio. */
export function LanguagePreferenceRadio() {
  const locale = useLocale();
  const t = useT();

  return (
    <Seg<Locale>
      label={t("Interface language")}
      value={locale}
      onChange={setLocale}
      options={LOCALE_OPTIONS.map(({ value, label }) => ({
        value,
        label: (
          <span className="o-ws-seg-opt">
            <TranslateIcon aria-hidden />
            {label}
          </span>
        ),
      }))}
    />
  );
}
