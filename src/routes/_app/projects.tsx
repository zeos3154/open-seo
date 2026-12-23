import { useT } from "@/client/lib/i18n";
import * as React from "react";
import { projectsQueryOptions } from "@/client/features/projects/projectQueries";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";
import {
  FolderOpenIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  MagnifyingGlassMinusIcon,
  XIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  deleteArchivedProject,
  getArchivedProjects,
  restoreProject,
} from "@/serverFunctions/projects";
import {
  Btn,
  ConfirmAction,
  DataGrid,
  type GridColumn,
  SectionMessage,
} from "@/client/components/optic";
import { getLastProjectId } from "@/client/lib/active-project";
import { CreateProjectModal } from "@/client/features/projects/CreateProjectModal";
import { DomainIcon } from "@/client/features/projects/optic/DomainIcon";
import type { ProjectSummary } from "@/client/features/projects/types";
import {
  GhostRows,
  LoadError,
  Section,
  WorkspacePage,
} from "@/client/features/settings/optic/layout";
import { useOrgPermission } from "@/client/features/team/organizationQueries";
import {
  getLanguageOptions,
  LOCATION_OPTIONS,
} from "@/shared/keyword-locations";
import { pageHead } from "@/client/lib/pageHead";

export const Route = createFileRoute("/_app/projects")({
  head: () => pageHead("Projects"),
  component: ProjectsPage,
});

// Past this many projects, the list gets a filter.
const FILTER_THRESHOLD = 8;

function marketLabel(
  project: Pick<ProjectSummary, "locationCode" | "languageCode">,
  t: ReturnType<typeof useT>,
) {
  const country =
    LOCATION_OPTIONS.find((option) => option.code === project.locationCode)
      ?.label ?? t("Unknown market");
  const language = getLanguageOptions(project.locationCode).find(
    (option) => option.code === project.languageCode,
  )?.label;
  return language ? `${country} · ${language}` : country;
}

function ProjectsPage() {
  const t = useT();
  const [creating, setCreating] = React.useState(false);
  // Read after mount to keep SSR/first render stable.
  const [currentProjectId, setCurrentProjectId] = React.useState<string | null>(
    null,
  );
  React.useEffect(() => {
    setCurrentProjectId(getLastProjectId());
  }, []);
  const projectsQuery = useQuery(projectsQueryOptions());
  const canCreateProject = useOrgPermission({ project: ["create"] });

  return (
    <WorkspacePage
      wide
      title={t("Projects")}
      description={t(
        "Each project has its own Search Console, rank tracking, and audits.",
      )}
      actions={
        canCreateProject ? (
          <Btn
            variant="primary"
            icon={<PlusIcon aria-hidden />}
            onClick={() => setCreating(true)}
          >
            {t("New project")}
          </Btn>
        ) : null
      }
    >
      <ActiveProjects
        query={projectsQuery}
        currentProjectId={currentProjectId}
      />
      <ArchivedProjects />
      {creating ? (
        <CreateProjectModal onClose={() => setCreating(false)} />
      ) : null}
    </WorkspacePage>
  );
}

function projectColumns(
  t: ReturnType<typeof useT>,
): GridColumn<ProjectSummary & { current: boolean }>[] {
  return [
    {
      id: "name",
      header: t("Project"),
      // The name column stops growing, so wide screens keep the site close.
      width: "minmax(150px, 380px)",
      cell: (project) => (
        <span className="o-ws-proj">
          <Link
            to="/p/$projectId/settings"
            params={{ projectId: project.id }}
            className="o-ws-proj-link"
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
          >
            {project.name}
          </Link>
          {project.current ? (
            <span className="o-ws-tag o-ws-tag-accent">{t("Current")}</span>
          ) : null}
        </span>
      ),
    },
    {
      id: "domain",
      header: t("Website"),
      width: "minmax(120px, 1fr)",
      cell: (project) =>
        project.domain ? (
          <span className="o-ws-domain">
            <DomainIcon domain={project.domain} name={project.name} />
            <span>{project.domain}</span>
          </span>
        ) : (
          <span className="o-ws-faint">{t("No website")}</span>
        ),
    },
    {
      id: "market",
      header: t("Market"),
      width: "minmax(180px, 0.8fr)",
      hideBelow: 640,
      cell: (project) => (
        <span className="o-ws-muted">{marketLabel(project, t)}</span>
      ),
    },
  ];
}

function ActiveProjects({
  query,
  currentProjectId,
}: {
  query: UseQueryResult<ProjectSummary[]>;
  currentProjectId: string | null;
}) {
  const t = useT();
  const navigate = useNavigate();
  const [filter, setFilter] = React.useState("");
  const filterRef = React.useRef<HTMLInputElement>(null);
  const projects = query.data ?? [];
  const needle = filter.trim().toLowerCase();
  const rows = projects
    .filter((project) =>
      [project.name, project.domain ?? ""].some((text) =>
        text.toLowerCase().includes(needle),
      ),
    )
    .map((project) => ({
      ...project,
      current: project.id === currentProjectId,
    }));
  const showFilter = projects.length > FILTER_THRESHOLD;
  // One market for every project says nothing per row.
  const allColumns = projectColumns(t);
  const columns =
    new Set(projects.map((project) => marketLabel(project, t))).size > 1
      ? allColumns
      : allColumns.filter((column) => column.id !== "market");

  return (
    <Section
      title={t("Active")}
      count={query.data ? projects.length : undefined}
      flush
      className="o-ws-projects"
      actions={
        showFilter ? (
          <label className="o-field o-ws-filter">
            <MagnifyingGlassIcon aria-hidden />
            <input
              ref={filterRef}
              type="search"
              aria-label={t("Filter projects")}
              placeholder={t("Filter by name or website")}
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setFilter("");
              }}
            />
            {filter ? (
              <button
                type="button"
                className="o-ws-clear"
                aria-label={t("Clear filter")}
                onClick={() => {
                  setFilter("");
                  filterRef.current?.focus();
                }}
              >
                <XIcon aria-hidden />
              </button>
            ) : null}
          </label>
        ) : null
      }
    >
      {query.isPending ? (
        <GhostRows rows={6} label={t("Loading projects")} />
      ) : query.data === undefined ? (
        <LoadError
          error={query.error}
          fallback={t("We couldn't load your projects.")}
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
        />
      ) : (
        <>
          {query.isError ? (
            <LoadError
              error={query.error}
              fallback={t("We couldn't refresh your projects.")}
              onRetry={() => void query.refetch()}
              retrying={query.isFetching}
            />
          ) : null}
          {rows.length === 0 ? (
            needle ? (
              <SectionMessage
                compact
                icon={MagnifyingGlassMinusIcon}
                title={t("No projects match “{arg0}”", { arg0: filter.trim() })}
                actions={
                  <Btn size="sm" onClick={() => setFilter("")}>
                    {t("Clear filter")}
                  </Btn>
                }
              />
            ) : (
              <SectionMessage
                compact
                icon={FolderOpenIcon}
                title={t("No active projects")}
              >
                {t("Create one to start tracking a site.")}
              </SectionMessage>
            )
          ) : (
            <DataGrid
              label={t("Projects")}
              columns={columns}
              rows={rows}
              getRowId={(project) => project.id}
              currentRowId={currentProjectId}
              onRowOpen={(project) =>
                void navigate({
                  to: "/p/$projectId/settings",
                  params: { projectId: project.id },
                })
              }
            />
          )}
        </>
      )}
    </Section>
  );
}

type ArchivedProject = Awaited<ReturnType<typeof getArchivedProjects>>[number];

function ArchivedProjects() {
  const t = useT();
  const columns: GridColumn<ArchivedProject>[] = [
    {
      id: "name",
      header: t("Project"),
      width: "minmax(150px, 380px)",
      cell: (project) => <span className="o-ws-muted">{project.name}</span>,
    },
    {
      id: "domain",
      header: t("Website"),
      width: "minmax(120px, 1fr)",
      hideBelow: 520,
      cell: (project) =>
        project.domain ? (
          <span className="o-ws-muted">{project.domain}</span>
        ) : (
          <span className="o-ws-faint">{t("No website")}</span>
        ),
    },
  ];
  const queryClient = useQueryClient();
  const archivedQuery = useQuery({
    queryKey: ["projects", "archived"],
    queryFn: () => getArchivedProjects(),
  });
  const archived = archivedQuery.data ?? [];

  const restoreMutation = useMutation({
    mutationFn: (projectId: string) =>
      restoreProject({ data: { archivedProjectId: projectId } }),
    onSuccess: async () => {
      // Prefix match invalidates both the active and archived lists.
      await queryClient.invalidateQueries({
        queryKey: projectsQueryOptions().queryKey,
      });
      toast.success(t("Project restored"));
    },
  });

  const [deleting, setDeleting] = React.useState<{
    id: string;
    name: string;
  } | null>(null);
  const deleteMutation = useMutation({
    mutationFn: (projectId: string) =>
      deleteArchivedProject({ data: { archivedProjectId: projectId } }),
    onSuccess: async () => {
      setDeleting(null);
      await queryClient.invalidateQueries({
        queryKey: ["projects", "archived"],
      });
      toast.success(t("Project deleted"));
    },
  });

  if (archived.length === 0) return null;

  return (
    <Section
      title={t("Archived")}
      count={archived.length}
      description={t(
        "Archived projects keep their data and stop scheduled checks.",
      )}
      flush
      className="o-ws-archived"
    >
      <DataGrid
        label={t("Archived projects")}
        columns={columns}
        rows={archived}
        getRowId={(project) => project.id}
        actionsWidth="200px"
        actionsVisible
        rowActions={(project) => (
          <>
            <Btn
              size="sm"
              pending={
                restoreMutation.isPending &&
                restoreMutation.variables === project.id
              }
              disabled={restoreMutation.isPending}
              onClick={() => restoreMutation.mutate(project.id)}
            >
              {t("Restore")}
            </Btn>
            <Btn
              size="sm"
              variant="quiet"
              className="o-ws-quiet-danger"
              onClick={() => setDeleting(project)}
            >
              {t("Delete")}
            </Btn>
          </>
        )}
      />
      {deleting ? (
        <ConfirmAction
          title={t("Delete “{arg0}” for good?", { arg0: deleting.name })}
          confirmLabel={t("Delete permanently")}
          pending={deleteMutation.isPending}
          onClose={() => setDeleting(null)}
          onConfirm={() => deleteMutation.mutate(deleting.id)}
        >
          {t(
            "This deletes the project and all its data, including audits, rank tracking, saved keywords, reports, and AI visibility results. It can't be undone.",
          )}
        </ConfirmAction>
      ) : null}
    </Section>
  );
}
