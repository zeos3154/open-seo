import { useT } from "@/client/lib/i18n";
import { createFileRoute } from "@tanstack/react-router";
import {
  CommandBlock,
  helpLinkClassName,
  SecretHelpPage,
} from "@/client/features/help/SecretHelpPage";
import { pageHead } from "@/client/lib/pageHead";

const OPENROUTER_KEYS_URL = "https://openrouter.ai/settings/keys";

export const Route = createFileRoute("/_app/help/openrouter-api-key")({
  head: () => pageHead("OpenRouter API key"),
  component: OpenrouterApiKeyHelpPage,
});

function OpenrouterApiKeyHelpPage() {
  const t = useT();
  const accountStep = (
    <li>
      {t("Create an account at")}{" "}
      <a
        className={helpLinkClassName}
        href="https://openrouter.ai"
        target="_blank"
        rel="noreferrer"
      >
        openrouter.ai
      </a>{" "}
      {t("and add credits (pay-as-you-go, like DataForSEO).")}
    </li>
  );
  const keyStep = (
    <li>
      {t("Go to")}{" "}
      <a
        className={helpLinkClassName}
        href={OPENROUTER_KEYS_URL}
        target="_blank"
        rel="noreferrer"
      >
        OpenRouter API Keys
      </a>{" "}
      {t('and click "Create API Key".')}
    </li>
  );
  return (
    <SecretHelpPage
      title={t("Set up your OpenRouter API key")}
      intro={
        <>
          {t("Set")} <code>OPENROUTER_API_KEY</code>{" "}
          {t(
            "to let OpenSEO research your website and suggest prompts for AI visibility. Other features work without it.",
          )}
        </>
      }
      everyAppIntro={t(
        "Prompt suggestions and website research run on OpenRouter. On Every App the gateway holds the key once, for every app.",
      )}
      secretName="OPENROUTER_API_KEY"
      steps={
        <>
          {accountStep}
          {keyStep}
          <li>
            {t("Save the key as the")} <code>OPENROUTER_API_KEY</code>{" "}
            {t("secret in your environment:")}
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                {t("Docker self-hosting:")} <code>.env</code>
              </li>
              <li>{t("Cloudflare: set it in the Workers UI (see below)")}</li>
              <li>
                {t("Local development:")} <code>.env.local</code>
              </li>
            </ul>
          </li>
          <li>{t("Restart OpenSEO.")}</li>
        </>
      }
      everyAppSteps={
        <>
          {accountStep}
          {keyStep}
          <li>
            {t(
              "An owner or admin runs this from the Every App checkout and pastes the key:",
            )}
            <CommandBlock command="pnpm everyapp secret set OPENROUTER_API_KEY" />
          </li>
          <li>{t("Reload OpenSEO.")}</li>
        </>
      }
      dashboardPasteStep={t("Paste your OpenRouter API key and save.")}
      terminalPromptHint={t("Paste your OpenRouter API key when prompted.")}
    />
  );
}
