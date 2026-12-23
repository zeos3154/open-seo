import type { WrappedService } from "@/server/features/wrapped/WrappedService";
import { WrappedPeriodMode, WrappedWin } from "@/shared/seo-wrapped";

function weeks(value: number, count = 12) {
  return Array.from({ length: count }, (_, index) =>
    Math.round(value * (0.6 + index / count)),
  );
}

export function getFixtureWrappedDeck(): NonNullable<
  Awaited<ReturnType<typeof WrappedService.getDeck>>
> {
  const weeklyClicks = weeks(120);
  const prevWeeklyClicks = weeks(80);
  const weeklyImpressions = weeks(2400);
  const prevWeeklyImpressions = weeks(1800);
  const days = Array.from({ length: 90 }, (_, index) => {
    const date = new Date(Date.UTC(2026, 0, 1 + index));
    return [date.toISOString().slice(0, 10), index % 6 === 0 ? 2 : 1] as const;
  });
  return {
    period: {
      mode: WrappedPeriodMode.Recent,
      installedOn: "2025-01-01",
      startDate: "2026-01-01",
      endDate: "2026-03-31",
      baselineStartDate: "2025-10-03",
      baselineEndDate: "2025-12-31",
      days: 90,
    },
    wins: [
      WrappedWin.Clicks,
      WrappedWin.Impressions,
      WrappedWin.Top10,
      WrappedWin.Climbers,
    ],
    project: { name: "Bad SEO", domain: "badseo.test" },
    search: {
      clicks: weeklyClicks.reduce((sum, value) => sum + value, 0),
      impressions: weeklyImpressions.reduce((sum, value) => sum + value, 0),
      position: 7.4,
      prevClicks: prevWeeklyClicks.reduce((sum, value) => sum + value, 0),
      prevImpressions: prevWeeklyImpressions.reduce(
        (sum, value) => sum + value,
        0,
      ),
      prevPosition: 9.1,
      weeklyClicks,
      prevWeeklyClicks,
      weeklyImpressions,
      topQuery: {
        key: "seo audit",
        clicks: 520,
        prevClicks: 180,
        weeklyClicks: weeks(30),
        prevWeeklyClicks: weeks(10),
      },
      topPage: {
        key: "https://badseo.test/guides/seo-audit",
        clicks: 460,
        prevClicks: 160,
        weeklyClicks: weeks(25),
        prevWeeklyClicks: weeks(9),
      },
    },
    rankings: {
      compared: 40,
      top10Before: 12,
      top10Now: 26,
      improved: 18,
      declined: 4,
      climbers: [
        { keyword: "seo audit", from: 18, to: 4 },
        { keyword: "broken links checker", from: 12, to: 3 },
        { keyword: "technical seo guide", from: 9, to: 2 },
      ],
      weeklyTop10: [12, 14, 16, 18, 21, 23, 26],
    },
    activity: {
      audits: 3,
      pagesCrawled: 150,
      rankChecks: 24,
      aiChecks: 6,
      reports: 2,
      savedKeywords: 35,
      days: Object.fromEntries(days.map(([date, count]) => [date, count * 2])),
    },
  };
}
