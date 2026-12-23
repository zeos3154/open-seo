import { useT } from "@/client/lib/i18n";
import type { ReactNode } from "react";
import { CopyButton } from "@/client/components/optic";
import {
  Section,
  WorkspacePage,
} from "@/client/features/settings/optic/layout";
import { isEveryAppClientAuthMode } from "@/lib/auth-mode";

export const helpLinkClassName = "o-ws-link";

/** A terminal command with a copy button on its centre line. */
export function CommandBlock({ command }: { command: string }) {
  const t = useT();
  return (
    <div className="o-ws-cmd">
      <pre>
        <code>{command}</code>
      </pre>
      <CopyButton
        value={command}
        successMessage={t("Command copied")}
        label={t("Copy command")}
        variant="quiet"
        iconOnly
      />
    </div>
  );
}

/**
 * Instructions for setting one secret: the self-hosting steps, or on Every
 * App the steps for the gateway, which holds the key for every app.
 */
export function SecretHelpPage({
  title,
  intro,
  everyAppIntro,
  secretName,
  steps,
  everyAppSteps,
  dashboardPasteStep,
  terminalPromptHint,
}: {
  title: string;
  intro: ReactNode;
  /** The intro on Every App, where the gateway holds the key. */
  everyAppIntro: ReactNode;
  secretName: string;
  /** The `<li>` items of the "Steps" card. */
  steps: ReactNode;
  /** The `<li>` items of the "Steps" card on Every App. */
  everyAppSteps: ReactNode;
  dashboardPasteStep: ReactNode;
  terminalPromptHint: ReactNode;
}) {
  const t = useT();
  const everyApp = isEveryAppClientAuthMode();
  return (
    <WorkspacePage title={title} description={everyApp ? everyAppIntro : intro}>
      <Section
        title={t("Get the key")}
        description={
          everyApp
            ? t("Not an owner or admin? Send this page to one.")
            : undefined
        }
      >
        <ol className="o-ws-steps o-ws-help-steps">
          {everyApp ? everyAppSteps : steps}
        </ol>
      </Section>

      {everyApp ? null : (
        <Section title={t("Add it to Cloudflare Workers")}>
          <ol className="o-ws-steps o-ws-help-steps">
            <li>
              {t("In Cloudflare, go to")} <code>{t("Compute")}</code> →{" "}
              <code>{t("Workers & Pages")}</code>{" "}
              {t("and open your OpenSEO Worker.")}
            </li>
            <li>
              {t("Open")} <code>{t("Settings")}</code>.
            </li>
            <li>
              {t("Go to")} <code>{t("Variables & Secrets")}</code>{" "}
              {t("and add a new secret named")} <code>{secretName}</code>.
            </li>
            <li>{dashboardPasteStep}</li>
          </ol>
          <div className="o-ws-help-alt">
            <p>{t("Or set the same secret from your terminal:")}</p>
            <CommandBlock command={`npx wrangler secret put ${secretName}`} />
            <p className="o-ws-faint">{terminalPromptHint}</p>
          </div>
        </Section>
      )}
    </WorkspacePage>
  );
}
