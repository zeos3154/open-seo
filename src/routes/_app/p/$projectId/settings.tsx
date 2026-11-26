import { createFileRoute, Outlet } from "@tanstack/react-router";
import { ProjectPageHeader } from "@/client/features/projects/ProjectPageHeader";
import { SettingsTabs } from "@/client/features/projects/SettingsTabs";
import { useT } from "@/client/lib/i18n";
import { pageHead } from "@/client/lib/pageHead";

export const Route = createFileRoute("/_app/p/$projectId/settings")({
  head: () => pageHead("Project settings"),
  component: ProjectSettingsLayout,
});

function ProjectSettingsLayout() {
  const { projectId } = Route.useParams();
  const t = useT();

  return (
    <div className="h-full overflow-auto px-4 py-4 pb-24 md:px-6 md:py-6 md:pb-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="space-y-4">
          <ProjectPageHeader
            projectId={projectId}
            title={t("Project settings")}
            showBackLink
          />
          <SettingsTabs projectId={projectId} />
        </div>

        <Outlet />
      </div>
    </div>
  );
}
