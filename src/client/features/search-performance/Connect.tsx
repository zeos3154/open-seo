import { translateCurrent, useT } from "@/client/lib/i18n";
import {
  ArrowsDownUpIcon,
  ChartLineIcon,
  TargetIcon,
} from "@phosphor-icons/react";
import { GoogleConnectionCard } from "@/client/features/integrations/GoogleConnectionCard";

const FEATURES = [
  {
    icon: ChartLineIcon,
    get title() {
      return translateCurrent("Performance");
    },
    get text() {
      return translateCurrent(
        "Clicks, impressions, click-through rate and average position by day.",
      );
    },
  },
  {
    icon: ArrowsDownUpIcon,
    get title() {
      return translateCurrent("What moved");
    },
    get text() {
      return translateCurrent(
        "The queries and pages that gained or lost the most clicks.",
      );
    },
  },
  {
    icon: TargetIcon,
    get title() {
      return translateCurrent("Opportunities");
    },
    get text() {
      return translateCurrent(
        "Queries where you rank 5 to 20, with the page to improve.",
      );
    },
  },
];

/**
 * Before Search Console is connected: the connection, centred (link a Google
 * account, then choose a property), over what this page will show.
 */
export function ConnectSearchConsole({ projectId }: { projectId: string }) {
  const t = useT();
  return (
    <GoogleConnectionCard
      provider="gsc"
      projectId={projectId}
      start
      footer={
        <ul
          className="sp-start-features"
          aria-label={t("What you'll see here")}
        >
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Icon aria-hidden />
              <b>{title}</b>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      }
    />
  );
}
