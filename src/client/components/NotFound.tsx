import { useT } from "@/client/lib/i18n";
import { Link } from "@tanstack/react-router";
import { btnClass } from "@/client/components/optic";
import { StatusCard } from "@/client/components/StatusCard";

export function NotFound() {
  const t = useT();
  return (
    <div className="flex min-h-full items-center justify-center p-4">
      <StatusCard
        title="404"
        actions={
          <Link to="/" className={btnClass("primary")}>
            {t("Home")}
          </Link>
        }
      >
        {t("The page you are looking for does not exist.")}
      </StatusCard>
    </div>
  );
}
