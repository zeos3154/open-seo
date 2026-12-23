import { translateCurrent } from "@/client/lib/i18n";
import {
  TerminalWindowIcon,
  ClipboardTextIcon,
  FolderPlusIcon,
  GlobeIcon,
  LightbulbIcon,
  SparkleIcon,
  UsersIcon,
} from "@phosphor-icons/react";
import type { DashboardActivation } from "@/server/features/dashboard/services/DashboardService";
import type { DashboardSetupStep } from "@/types/schemas/dashboard";

export const setupSteps: {
  id: DashboardSetupStep;
  label: string;
  detail: string;
  icon: typeof GlobeIcon;
  skipLabel: string;
}[] = [
  {
    id: "competitor",
    get label() {
      return translateCurrent("Explore a competitor");
    },
    get detail() {
      return translateCurrent("Find topics and links worth learning from.");
    },
    icon: GlobeIcon,
    get skipLabel() {
      return translateCurrent("Skip for now");
    },
  },
  {
    id: "keywords",
    get label() {
      return translateCurrent("Get keyword ideas");
    },
    get detail() {
      return translateCurrent(
        "Start from one keyword and see what people search for.",
      );
    },
    icon: LightbulbIcon,
    get skipLabel() {
      return translateCurrent("Skip for now");
    },
  },
  {
    id: "audit",
    get label() {
      return translateCurrent("Audit your site");
    },
    get detail() {
      return translateCurrent(
        "Crawl for broken links, missing tags, and indexability problems.",
      );
    },
    icon: ClipboardTextIcon,
    get skipLabel() {
      return translateCurrent("Skip for now");
    },
  },
  {
    id: "mcp",
    get label() {
      return translateCurrent("Connect your AI agent");
    },
    get detail() {
      return translateCurrent(
        "Use OpenSEO inside Claude or your favorite agent.",
      );
    },
    icon: TerminalWindowIcon,
    get skipLabel() {
      return translateCurrent("Skip for now");
    },
  },
  {
    id: "skills",
    get label() {
      return translateCurrent("Try OpenSEO skills");
    },
    get detail() {
      return translateCurrent("Give your agent repeatable SEO workflows.");
    },
    icon: SparkleIcon,
    get skipLabel() {
      return translateCurrent("Dismiss");
    },
  },
  {
    id: "team",
    get label() {
      return translateCurrent("Invite a teammate");
    },
    get detail() {
      return translateCurrent("Share the work, or keep things solo for now.");
    },
    icon: UsersIcon,
    get skipLabel() {
      return translateCurrent("Skip");
    },
  },
  {
    id: "project",
    get label() {
      return translateCurrent("Working on multiple websites?");
    },
    get detail() {
      return translateCurrent(
        "Create another project, or let your AI agent set up a list of sites.",
      );
    },
    icon: FolderPlusIcon,
    get skipLabel() {
      return translateCurrent("I only need one project");
    },
  },
];

export function isAgentConnected(activation: DashboardActivation) {
  return (
    activation.mcp.authorizedAt !== null ||
    activation.mcp.firstToolCallAt !== null
  );
}

export function getVisibleSteps(
  activation: DashboardActivation,
  includeTeam: boolean,
) {
  return setupSteps.filter((step) => {
    if (step.id === "team") return includeTeam;
    if (step.id === "skills") return isAgentConnected(activation);
    return true;
  });
}

export function getStepStatus(
  activation: DashboardActivation,
  step: DashboardSetupStep,
): "done" | "skipped" | "todo" {
  const completed: Record<DashboardSetupStep, boolean> = {
    competitor: activation.competitorResearchedAt !== null,
    keywords: activation.keywordsResearchedAt !== null,
    audit: activation.hasAudit,
    mcp: isAgentConnected(activation),
    skills: activation.hasSkillReport,
    team: activation.hasTeammate,
    project: activation.hasMultipleProjects,
  };
  if (completed[step]) return "done";
  if (!activation.dismissedSteps.includes(step)) return "todo";
  return completeWhenSkipped.has(step) ? "done" : "skipped";
}

// Skipping these marks them complete, so they never wait in "saved for later".
const completeWhenSkipped = new Set<DashboardSetupStep>([
  "skills",
  "team",
  "project",
]);
