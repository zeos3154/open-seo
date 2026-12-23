import { useT } from "@/client/lib/i18n";
import type { ComponentProps } from "react";
import { CopyButton } from "@/client/components/optic";

/** Copies a prompt for an AI coding agent, built from the audit's issues. */
export function CopyPromptButton({
  build,
  ...props
}: { build: () => Promise<string> } & Pick<
  ComponentProps<typeof CopyButton>,
  "variant" | "className" | "title" | "ariaLabel"
>) {
  const t = useT();
  return (
    <CopyButton
      value={build}
      label={t("Copy prompt")}
      successMessage={t("Prompt copied")}
      loadFailed="Couldn't load the issues for the prompt. Try again."
      {...props}
    />
  );
}
