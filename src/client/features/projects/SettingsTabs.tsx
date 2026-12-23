import { useT } from "@/client/lib/i18n";
import { Link } from "@tanstack/react-router";
import { NavSeg, navLinkActive } from "@/client/features/settings/optic/layout";

export function SettingsTabs({ projectId }: { projectId: string }) {
  const t = useT();
  return (
    <NavSeg label={t("Project settings sections")}>
      <Link
        to="/p/$projectId/settings"
        params={{ projectId }}
        activeOptions={{ exact: true }}
        activeProps={navLinkActive}
      >
        {t("General")}
      </Link>
      <Link
        to="/p/$projectId/settings/integrations"
        params={{ projectId }}
        activeProps={navLinkActive}
      >
        {t("Integrations")}
      </Link>
      <Link
        to="/p/$projectId/settings/context"
        params={{ projectId }}
        activeProps={navLinkActive}
      >
        {t("Context")}
      </Link>
    </NavSeg>
  );
}
