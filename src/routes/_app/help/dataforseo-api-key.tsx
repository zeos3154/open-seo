import { useT } from "@/client/lib/i18n";
import { createFileRoute } from "@tanstack/react-router";
import {
  CommandBlock,
  helpLinkClassName,
  SecretHelpPage,
} from "@/client/features/help/SecretHelpPage";
import { pageHead } from "@/client/lib/pageHead";

const DATAFORSEO_API_ACCESS_URL = "https://app.dataforseo.com/api-access";
const TREG_URL = "https://treg.to";

export const Route = createFileRoute("/_app/help/dataforseo-api-key")({
  head: () => pageHead("DataForSEO API key"),
  component: DataforseoApiKeyHelpPage,
});

function DataforseoApiKeyHelpPage() {
  const t = useT();
  const requestStep = (
    <li>
      {t("Go to")}{" "}
      <a
        className={helpLinkClassName}
        href={DATAFORSEO_API_ACCESS_URL}
        target="_blank"
        rel="noreferrer"
      >
        DataForSEO API Access
      </a>{" "}
      {t("and request API credentials by email.")}
    </li>
  );
  const encodeStep = (
    <li>
      {t(
        "Base64 encode your DataForSEO login and API password in this format:",
      )}
      <CommandBlock command="printf '%s' 'YOUR_LOGIN:YOUR_PASSWORD' | base64" />
    </li>
  );
  return (
    <SecretHelpPage
      title={t("Set up your DataForSEO API key")}
      intro={
        <>
          {t("OpenSEO needs the")} <code>DATAFORSEO_API_KEY</code>{" "}
          {t("secret before keyword, domain, and SEO data workflows can run.")}
        </>
      }
      everyAppIntro={t(
        "OpenSEO's keyword, domain, backlink and rank data comes from DataForSEO. On Every App the gateway holds the key once, for every app.",
      )}
      secretName="DATAFORSEO_API_KEY"
      steps={
        <>
          {requestStep}
          {encodeStep}
          <li>
            {t("Save the output as the")} <code>DATAFORSEO_API_KEY</code>{" "}
            {t("secret in your environment.")}
          </li>
        </>
      }
      everyAppSteps={
        <>
          {requestStep}
          {encodeStep}
          <li>
            {t(
              "An owner or admin runs this from the Every App checkout and pastes the value:",
            )}
            <CommandBlock command="pnpm everyapp secret set DATAFORSEO_API_KEY" />
          </li>
          <li>{t("Reload OpenSEO: it uses the key on its next request.")}</li>
          <li>
            {t("No DataForSEO account? Create a team at")}{" "}
            <a
              className={helpLinkClassName}
              href={TREG_URL}
              target="_blank"
              rel="noreferrer"
            >
              treg
            </a>
            {t(
              ", which sells DataForSEO calls from a prepaid balance, and set its API token instead:",
            )}
            <CommandBlock command="pnpm everyapp secret set TREG_API_TOKEN" />
          </li>
        </>
      }
      dashboardPasteStep={t(
        "Paste the base64 value from the terminal command above and save.",
      )}
      terminalPromptHint={
        <>
          {t("Use the base64 value of")} <code>login:password</code>{" "}
          {t("when prompted.")}
        </>
      }
    />
  );
}
