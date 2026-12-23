import { translateCurrent } from "@/client/lib/i18n";
import { dateFormat, numberFormat } from "@/client/lib/intl";
import type { getSeoWrapped } from "@/serverFunctions/wrapped";
import { WRAPPED_LINK } from "@/client/features/wrapped/wrappedLinks";
import { WrappedPeriodMode, WrappedWin } from "@/shared/seo-wrapped";

export type WrappedDeckData = NonNullable<
  Awaited<ReturnType<typeof getSeoWrapped>>
>;

export enum WrappedSlideKind {
  Intro = "intro",
  Clicks = "clicks",
  Impressions = "impressions",
  Query = "query",
  Page = "page",
  Rankings = "rankings",
  Activity = "activity",
  Summary = "summary",
}

/** The slides this deck has data for, in order. Empty when it has none. */
export function buildSlides(deck: WrappedDeckData): WrappedSlideKind[] {
  const { search, rankings, activity } = deck;
  const slides: WrappedSlideKind[] = [];
  if (search && (search.clicks > 0 || search.prevClicks > 0))
    slides.push(WrappedSlideKind.Clicks);
  if (search && search.impressions > 0)
    slides.push(WrappedSlideKind.Impressions);
  if (search?.topQuery) slides.push(WrappedSlideKind.Query);
  if (search?.topPage) slides.push(WrappedSlideKind.Page);
  if (rankings) slides.push(WrappedSlideKind.Rankings);
  if (activity && activityTotal(activity) > 0)
    slides.push(WrappedSlideKind.Activity);
  if (slides.length === 0) return [];
  const summary = search || rankings ? [WrappedSlideKind.Summary] : [];
  return [WrappedSlideKind.Intro, ...slides, ...summary];
}

type WrappedActivity = NonNullable<WrappedDeckData["activity"]>;

/** Every action counted on the activity slide. */
export function activityTotal(activity: WrappedActivity) {
  return (
    activity.audits +
    activity.rankChecks +
    activity.aiChecks +
    activity.reports +
    activity.savedKeywords
  );
}

/** A weekly series without its last block when that block is shorter than
 *  a week, so a chart doesn't end on a false drop. */
export function fullWeeks(values: number[], period: WrappedDeckData["period"]) {
  return period.days % 7 === 0 ? values : values.slice(0, -1);
}

/** Actions per 7-day block of the period, for the summary's sparkline. */
export function weeklyActivity(
  activity: WrappedActivity,
  period: WrappedDeckData["period"],
) {
  const start = Date.parse(`${period.startDate}T00:00:00Z`);
  const weeks = Array.from({ length: Math.ceil(period.days / 7) }, () => 0);
  for (const [date, count] of Object.entries(activity.days)) {
    const week = Math.floor(
      (Date.parse(`${date}T00:00:00Z`) - start) / (7 * 86_400_000),
    );
    if (week >= 0 && week < weeks.length) weeks[week] += count;
  }
  return fullWeeks(weeks, period);
}

/** Tracked keywords in the top 10 per week, from the first week with a
 *  check. */
export function top10Series(
  rankings: NonNullable<WrappedDeckData["rankings"]>,
) {
  return rankings.weeklyTop10.filter(
    (value): value is number => value !== null,
  );
}

/** The intro's terrain: clicks per week across both periods when Search
 *  Console is connected, else the top-10 count, else the work done. A deck
 *  with none of them has no slides. */
export function introSeries(deck: WrappedDeckData): {
  values: number[];
  split?: number;
} {
  if (deck.search) {
    const before = fullWeeks(deck.search.prevWeeklyClicks, deck.period);
    return {
      values: [...before, ...fullWeeks(deck.search.weeklyClicks, deck.period)],
      split: before.length,
    };
  }
  if (deck.rankings) return { values: top10Series(deck.rankings) };
  return {
    values: deck.activity ? weeklyActivity(deck.activity, deck.period) : [],
  };
}

/** Which way a number moved and by how much: "82%", or "10,400×" from ten
 *  times up, where a percentage stops reading as a number. Null when there
 *  was nothing before. */
export function describeChange(current: number, previous: number) {
  if (previous <= 0) return null;
  const ratio = current / previous;
  const percent = Math.round((ratio - 1) * 100);
  return {
    direction: percent > 0 ? "up" : percent < 0 ? "down" : "flat",
    amount:
      ratio >= 10
        ? `${numberFormat().format(Math.round(ratio))}×`
        : `${numberFormat().format(Math.abs(percent))}%`,
  } as const;
}

function formatDay(date: string, short = false) {
  return dateFormat({
    month: "short",
    day: "numeric",
    year: short ? undefined : "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function periodLabel(period: WrappedDeckData["period"]) {
  return period.mode === WrappedPeriodMode.SinceInstall
    ? translateCurrent("Since {arg0}", { arg0: formatDay(period.installedOn) })
    : `${formatDay(period.startDate, true)} – ${formatDay(period.endDate)}`;
}

/** The period's name beside the baseline's "Before". */
export function periodName(period: WrappedDeckData["period"]) {
  return period.mode === WrappedPeriodMode.SinceInstall
    ? translateCurrent("Since you started")
    : translateCurrent("Last {arg0} days", { arg0: period.days });
}

/** "the 120 days before", for "up 42% on the 120 days before". */
export function baselineLabel(period: WrappedDeckData["period"]) {
  return period.mode === WrappedPeriodMode.SinceInstall
    ? translateCurrent("the {arg0} days before you started", {
        arg0: period.days,
      })
    : translateCurrent("the {arg0} days before", { arg0: period.days });
}

/** The deck's one-line headline: its biggest win, or a neutral line. */
export function headline(deck: WrappedDeckData): string {
  const { search, rankings, wins } = deck;
  if (search && wins.includes(WrappedWin.Clicks)) {
    const change = describeChange(search.clicks, search.prevClicks);
    return change === null
      ? translateCurrent("Your first clicks from Google")
      : translateCurrent("Clicks up {arg0}", { arg0: change.amount });
  }
  if (search && wins.includes(WrappedWin.Impressions)) {
    const change = describeChange(search.impressions, search.prevImpressions);
    return change === null
      ? translateCurrent("Google started showing you")
      : translateCurrent("Impressions up {arg0}", { arg0: change.amount });
  }
  if (rankings && wins.includes(WrappedWin.Top10)) {
    const gained = rankings.top10Now - rankings.top10Before;
    return gained === 1
      ? translateCurrent("1 more keyword in the top 10")
      : translateCurrent("{count} more keywords in the top 10", {
          count: gained,
        });
  }
  if (rankings && wins.includes(WrappedWin.Climbers))
    return rankings.improved === 1
      ? translateCurrent("1 keyword climbed")
      : translateCurrent("{count} keywords climbed", {
          count: rankings.improved,
        });
  return translateCurrent("Here’s where things stand");
}

// Slides and posts name a page without its query string, which can carry
// private parameters (tokens, emails) into a public post.

/** A page URL for a slide: its path, or its host for the home page, which a
 *  bare "/" would not name. */
export function pagePath(url: string) {
  const { host, pathname } = new URL(url);
  return pathname === "/" ? host : pathname;
}

/** A page as a post names it: "openseo.so/pricing", or "openseo.so’s home
 *  page", which the bare host would confuse with the whole site. */
function pageName(url: string) {
  const { host, pathname } = new URL(url);
  return pathname === "/"
    ? translateCurrent("{arg0}’s home page", { arg0: host })
    : `${host}${pathname}`;
}

const shareSuffix = () =>
  translateCurrent("Get your SEO Wrapped: {arg0}", {
    arg0: `https://app.openseo.so${WRAPPED_LINK}`,
  });

/** ", up 82%" when a number grew; posts only celebrate. */
function upBy(current: number, previous: number) {
  const change = describeChange(current, previous);
  return change?.direction === "up"
    ? translateCurrent(", up {arg0}", { arg0: change.amount })
    : "";
}

/** The post for the intro and summary: the deck's biggest win, said the way
 *  a person would. */
function winCaption(deck: WrappedDeckData, site: string) {
  const { search, rankings, wins } = deck;
  if (search && wins.includes(WrappedWin.Clicks)) {
    const change = describeChange(search.clicks, search.prevClicks);
    return change === null
      ? translateCurrent("{arg0} got its first clicks from Google this year.", {
          arg0: site,
        })
      : translateCurrent("Clicks were up {arg0} for {arg1} this year.", {
          arg0: change.amount,
          arg1: site,
        });
  }
  if (search && wins.includes(WrappedWin.Impressions)) {
    const change = describeChange(search.impressions, search.prevImpressions);
    return change === null
      ? translateCurrent("Google started showing {arg0} this year.", {
          arg0: site,
        })
      : translateCurrent("Impressions were up {arg0} for {arg1} this year.", {
          arg0: change.amount,
          arg1: site,
        });
  }
  if (rankings && wins.includes(WrappedWin.Top10)) {
    const gained = rankings.top10Now - rankings.top10Before;
    return gained === 1
      ? translateCurrent(
          "{arg0} got 1 more keyword into Google’s top 10 this year.",
          { arg0: site },
        )
      : translateCurrent(
          "{arg0} got {count} more keywords into Google’s top 10 this year.",
          { arg0: site, count: gained },
        );
  }
  if (rankings && wins.includes(WrappedWin.Climbers))
    return translateCurrent(
      "{arg0} of {arg1}’s keywords climbed in Google this year.",
      { arg0: rankings.improved, arg1: site },
    );
  return translateCurrent("Here’s {arg0}’s year in SEO.", { arg0: site });
}

/** The post text that goes with a slide when it is shared. */
export function shareCaption(kind: WrappedSlideKind, deck: WrappedDeckData) {
  const { search, rankings, activity } = deck;
  const site = deck.project.domain ?? deck.project.name;
  const count = numberFormat();
  const line = (() => {
    switch (kind) {
      case WrappedSlideKind.Clicks:
        return search
          ? translateCurrent(
              "{arg0} got {arg1} clicks from Google this year{arg2}.",
              {
                arg0: site,
                arg1: count.format(search.clicks),
                arg2: upBy(search.clicks, search.prevClicks),
              },
            )
          : null;
      case WrappedSlideKind.Impressions:
        return search
          ? translateCurrent(
              "{arg0} showed up in Google {arg1} times this year{arg2}.",
              {
                arg0: site,
                arg1: count.format(search.impressions),
                arg2: upBy(search.impressions, search.prevImpressions),
              },
            )
          : null;
      case WrappedSlideKind.Query:
        return search?.topQuery
          ? translateCurrent(
              "“{arg0}” was {arg1}’s breakout search this year, with {arg2} clicks.",
              {
                arg0: search.topQuery.key,
                arg1: site,
                arg2: count.format(search.topQuery.clicks),
              },
            )
          : null;
      case WrappedSlideKind.Page:
        return search?.topPage
          ? translateCurrent("{arg0} picked up {arg1} more clicks this year.", {
              arg0: pageName(search.topPage.key),
              arg1: count.format(
                search.topPage.clicks - search.topPage.prevClicks,
              ),
            })
          : null;
      case WrappedSlideKind.Rankings:
        return rankings
          ? translateCurrent(
              "{arg0} went from {arg1} to {arg2} keywords in Google’s top 10 this year.",
              {
                arg0: site,
                arg1: rankings.top10Before,
                arg2: rankings.top10Now,
              },
            )
          : null;
      case WrappedSlideKind.Activity:
        return activity
          ? translateCurrent("Put in {arg0} SEO actions on {arg1} this year.", {
              arg0: count.format(activityTotal(activity)),
              arg1: site,
            })
          : null;
      case WrappedSlideKind.Intro:
      case WrappedSlideKind.Summary:
        return null;
    }
  })();
  return `${line ?? winCaption(deck, site)} ${shareSuffix()}`;
}
