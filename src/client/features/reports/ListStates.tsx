import { translateCurrent, useT } from "@/client/lib/i18n";
import { Link } from "@tanstack/react-router";
import {
  CopyIcon,
  LayoutIcon,
  ChatCenteredTextIcon,
  PlugIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { copyText } from "@/client/lib/clipboard";

/** Prompts that make an agent write and save a report. */
const PROMPTS = [
  {
    get text() {
      return translateCurrent(
        "Audit my site and save the findings as a report",
      );
    },
    get note() {
      return translateCurrent("SEO audit");
    },
  },
  {
    get text() {
      return translateCurrent(
        "Compare my site with my biggest competitor and save a report",
      );
    },
    get note() {
      return translateCurrent("Competitor analysis");
    },
  },
  {
    get text() {
      return translateCurrent(
        "Find keywords I could rank for and save a report",
      );
    },
    get note() {
      return translateCurrent("Keyword research");
    },
  },
];

/** No reports yet: how they get here, and the prompts that make one. */
export function ReportsStart({ projectId }: { projectId: string }) {
  const t = useT();
  const copy = async (text: string) => {
    try {
      await copyText(text);
      toast.success(t("Prompt copied. Paste it into your agent."));
    } catch {
      toast.error(t("Couldn't copy to the clipboard"));
    }
  };
  return (
    <div className="o-start o-rp-start">
      <section className="o-panel o-thick o-cast" aria-labelledby="ask-title">
        <div className="o-sub-head">
          <h2 className="o-sub-title o-rp-sub" id="ask-title">
            <ChatCenteredTextIcon aria-hidden />
            {t("Ask your agent for a report")}
          </h2>
        </div>
        <ul className="o-tiles">
          {PROMPTS.map((prompt) => (
            <li key={prompt.text}>
              <button
                type="button"
                className="o-tile o-rp-prompt"
                title={t("Copy this prompt")}
                onClick={() => void copy(prompt.text)}
              >
                <ChatCenteredTextIcon aria-hidden />
                <span className="o-tile-main">
                  <b>{prompt.text}</b>
                  <small>{prompt.note}</small>
                </span>
                <CopyIcon className="o-rp-copy" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section
        className="o-panel o-thick o-cast o-rp-connect"
        aria-labelledby="connect-title"
      >
        <div className="o-sub-head">
          <h2 className="o-sub-title o-rp-sub" id="connect-title">
            <PlugIcon aria-hidden />
            {t("Connect your agent")}
          </h2>
        </div>
        <p className="o-rp-lede">
          {t(
            "Reports come from the agent you already use, like Claude Code, Codex or ChatGPT, once it is connected to OpenSEO.",
          )}
        </p>
        <div className="o-rp-actions">
          <Link className="o-btn o-btn-primary" to="/ai">
            {t("Set up your agent")}
          </Link>
        </div>
        <div className="o-rp-aside">
          <h3 className="o-sub-title o-rp-sub">
            <LayoutIcon aria-hidden />
            {t("Templates")}
          </h3>
          <p className="o-rp-lede">
            {t(
              "For reports you send often, a template tells the agent who it is for, which sections it has and how it sounds.",
            )}
          </p>
          <div className="o-rp-actions">
            <Link
              className="o-btn o-btn-secondary o-sm"
              to="/p/$projectId/reports/templates"
              params={{ projectId }}
            >
              {t("Create a template")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
