import { useT } from "@/client/lib/i18n";
import { Spinner } from "@/client/components/optic";
import { OpticFinish } from "@/client/features/optic/OpticFinish";

/**
 * A full-screen spinner for the sign-in and account layouts, which have no app
 * chrome to show while the session loads. In the app, pages show skeletons.
 */
export function PageLoading() {
  const t = useT();
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <OpticFinish />
      <Spinner label={t("Loading")} />
    </div>
  );
}
