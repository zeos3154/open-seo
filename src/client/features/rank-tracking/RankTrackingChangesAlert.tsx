import { Info } from "lucide-react";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { useT } from "@/client/lib/i18n";

export function RankTrackingChangesAlert() {
  const t = useT();
  return (
    <Alert variant="info">
      <Info />
      <AlertDescription className="text-foreground">
        <p>
          <span className="font-medium">
            {t(
              "Rank tracking now detects and replaces incomplete Google results.",
            )}
          </span>{" "}
          {t(
            "Since September, Google has been serving incomplete results to all rank trackers.",
          )}{" "}
          <a
            href="https://openseo.so/blogs/state-of-rank-tracking-november-2026"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline underline-offset-4"
          >
            {t("Read what changed")}
          </a>
        </p>
      </AlertDescription>
    </Alert>
  );
}
