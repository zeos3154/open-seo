import { translateCurrent, useT } from "@/client/lib/i18n";
import type { ReactNode } from "react";
import { MonitorIcon, MoonIcon, SunIcon } from "@phosphor-icons/react";
import { Seg } from "@/client/components/optic";
import {
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/client/components/ui/dropdown-menu";
import { type ThemePreference, useThemePreference } from "@/client/lib/theme";

const THEME_OPTIONS: {
  value: ThemePreference;
  label: string;
  icon: ReactNode;
}[] = [
  {
    value: "system",
    get label() {
      return translateCurrent("System");
    },
    icon: <MonitorIcon />,
  },
  {
    value: "light",
    get label() {
      return translateCurrent("Light");
    },
    icon: <SunIcon />,
  },
  {
    value: "dark",
    get label() {
      return translateCurrent("Dark");
    },
    icon: <MoonIcon />,
  },
];

/** System / Light / Dark segmented radio for the account menu. */
export function ThemePreferenceRadio() {
  const t = useT();
  const { themePreference, setThemePreference } = useThemePreference();

  return (
    <Seg
      size="sm"
      label={t("Theme")}
      value={themePreference}
      onChange={setThemePreference}
      options={THEME_OPTIONS.map(({ value, label, icon }) => ({
        value,
        label: (
          <span title={t(label)} className="flex items-center [&_svg]:size-4">
            {icon}
            <span className="sr-only">{t(label)}</span>
          </span>
        ),
      }))}
    />
  );
}

export function ThemePreferenceDropdownItems() {
  const t = useT();
  const { themePreference, setThemePreference } = useThemePreference();

  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel>{t("Theme")}</DropdownMenuLabel>
      <DropdownMenuRadioGroup
        value={themePreference}
        onValueChange={(value) => {
          const option = THEME_OPTIONS.find((item) => item.value === value);
          if (option) setThemePreference(option.value);
        }}
      >
        {THEME_OPTIONS.map(({ value, label, icon }) => (
          <DropdownMenuRadioItem key={value} value={value}>
            {icon} {t(label)}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </DropdownMenuGroup>
  );
}
