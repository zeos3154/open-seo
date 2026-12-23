import { useT } from "@/client/lib/i18n";
import { Link } from "@tanstack/react-router";
import { KeyIcon } from "@phosphor-icons/react";
import { Btn, btnClass, Panel } from "@/client/components/optic";
import { GateFrame } from "@/client/features/projects/GateFrame";

export function OpenRouterKeySetup({
  onConfirm,
  pending,
}: {
  onConfirm: () => void;
  pending: boolean;
}) {
  const t = useT();
  return (
    <GateFrame>
      <Panel labelledBy="openrouter-key-title">
        <div className="o-msg o-msg-page">
          <span className="o-ic o-warn">
            <KeyIcon aria-hidden />
          </span>
          <h3 id="openrouter-key-title">{t("Add an OpenRouter API key")}</h3>
          <p>
            {t(
              "AI visibility uses OpenRouter to research your brand and suggest the prompts worth tracking, so you don't have to write them yourself. The tracking results, what ChatGPT and other AI engines actually answer, come from your DataForSEO account.",
            )}
          </p>
          <p>
            {t("Create a key on OpenRouter, set it as")}{" "}
            <code>OPENROUTER_API_KEY</code>
            {t(", restart OpenSEO, then confirm here. The")}{" "}
            <Link to="/help/openrouter-api-key">
              {t("OpenRouter API key setup guide")}
            </Link>{" "}
            {t("has the steps for each deployment.")}
          </p>
          <div className="o-actions">
            <Btn variant="primary" pending={pending} onClick={onConfirm}>
              {t("Confirm API key")}
            </Btn>
            <a
              href="https://openrouter.ai/settings/keys"
              target="_blank"
              rel="noreferrer"
              className={btnClass("secondary")}
            >
              {t("Open OpenRouter keys")}
            </a>
          </div>
        </div>
      </Panel>
    </GateFrame>
  );
}
