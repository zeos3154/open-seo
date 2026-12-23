import { translateCurrent, useT } from "@/client/lib/i18n";
import { WarningIcon, InfoIcon } from "@phosphor-icons/react";
import { CountryFlag } from "@/client/components/CountryFlag";
import { fmtInt, Favicon } from "@/client/components/optic";
import type { DomainOverview } from "@/client/features/domain/hooks/useDomainOverviewQuery";
import { LOCATION_OPTIONS } from "@/shared/keyword-locations";
import {
  RESEARCH_SCOPE_DESCRIPTIONS,
  RESEARCH_SCOPE_LABELS,
  type ResearchScope,
} from "@/shared/researchScope";
import { SCOPE_ICONS } from "./ScopePicker";

const SCOPE_COVERAGE: Record<ResearchScope, string> = {
  get subdomains() {
    return translateCurrent("the domain and its subdomains");
  },
  get domain() {
    return translateCurrent("this hostname, without subdomains");
  },
  get subfolder() {
    return translateCurrent("this folder and the pages under it");
  },
  get exact_url() {
    return translateCurrent("this one page");
  },
};

/**
 * The site in focus: what the lookup covers, in which market, and its two
 * numbers. Domain-wide numbers say so when the tables below are narrower.
 */
export function DomainSummary({
  overview,
  locationCode,
}: {
  overview: DomainOverview;
  locationCode: number;
}) {
  const t = useT();
  const country = LOCATION_OPTIONS.find((o) => o.code === locationCode);
  const ScopeIcon = SCOPE_ICONS[overview.scope];
  // domain_rank_overview can't be narrowed: its numbers always cover the
  // hostname plus subdomains.
  const domainWide = overview.scope !== "subdomains";

  return (
    <section
      className="o-panel o-thick o-cast o-dom-summary"
      aria-labelledby="dom-title"
    >
      <div className="o-ov-head">
        <Favicon domain={overview.domain} />
        <h2 id="dom-title" title={overview.displayTarget}>
          {overview.displayTarget}
        </h2>
        <span className="o-dom-tags">
          <span
            className="o-tag"
            title={t(RESEARCH_SCOPE_DESCRIPTIONS[overview.scope])}
          >
            <ScopeIcon aria-hidden />
            {t(RESEARCH_SCOPE_LABELS[overview.scope])}
          </span>
          {country ? (
            <span className="o-tag">
              <CountryFlag locationCode={country.code} />
              {country.label}
            </span>
          ) : null}
        </span>
      </div>
      {overview.hasData ? (
        <>
          <dl className="o-metrics">
            <div className="o-metric">
              <dt>{t("Organic traffic")}</dt>
              <dd>
                <span className="o-v">{fmtInt(overview.organicTraffic)}</span>
                <span className="o-u">{t("visits a month")}</span>
              </dd>
            </div>
            <div className="o-metric">
              <dt>{t("Organic keywords")}</dt>
              <dd>
                <span className="o-v">{fmtInt(overview.organicKeywords)}</span>
              </dd>
            </div>
          </dl>
          {domainWide ? (
            <p className="o-dom-note">
              <InfoIcon aria-hidden />
              <span>
                {t("These numbers cover all of")} {overview.domain}
                {t(", including subdomains. The tables below cover")}{" "}
                {SCOPE_COVERAGE[overview.scope]}.
              </span>
            </p>
          ) : null}
        </>
      ) : (
        <p className="o-notice" role="status">
          <WarningIcon aria-hidden />
          <span>
            {t("Not enough search data for")} {overview.displayTarget} {t("in")}{" "}
            {country?.label ?? t("this country")} {t("yet.")}
          </span>
        </p>
      )}
    </section>
  );
}
