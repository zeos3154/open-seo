import type { AuditService } from "@/server/features/audit/services/AuditService";
import type { AuditResultsService } from "@/server/features/audit/services/AuditResultsService";
import type { getSchedule } from "@/server/features/audit/services/auditSchedule";
import { AuditTrigger } from "@/shared/audit-schedule";
import { AuditStatus } from "@/shared/audit-status";

export const FIXTURE_AUDIT_ID = "e2e-audit-1";

const startedAt = "2026-05-01T10:00:00.000Z";
const completedAt = "2026-05-01T10:05:00.000Z";
const startUrl = "https://badseo.test/";
const config = {
  maxPages: 50,
  renderJavaScript: false,
  lighthouseStrategy: "none" as const,
  excludePaths: [],
  pathPrefix: undefined,
};

function status(): Awaited<ReturnType<typeof AuditService.getStatus>> {
  return {
    id: FIXTURE_AUDIT_ID,
    trigger: AuditTrigger.Manual,
    scheduledFor: null,
    startUrl,
    status: AuditStatus.Completed,
    pagesCrawled: 3,
    pagesTotal: 3,
    lighthouseTotal: 0,
    lighthouseCompleted: 0,
    lighthouseFailed: 0,
    currentPhase: null,
    excludePaths: [],
    pathPrefix: null,
    errorCode: null,
    startedAt,
    completedAt,
  };
}

const issueRows: Awaited<ReturnType<typeof AuditResultsService.getIssues>> = [
  {
    id: "issue-1",
    pageUrl: "https://badseo.test/",
    issueType: "missing-title",
    severity: "critical",
    detailsJson: "{}",
  },
  {
    id: "issue-2",
    pageUrl: "https://badseo.test/thin-content",
    issueType: "missing-title",
    severity: "critical",
    detailsJson: "{}",
  },
  {
    id: "issue-3",
    pageUrl: "https://badseo.test/broken-link",
    issueType: "broken-internal-link",
    severity: "warning",
    detailsJson: JSON.stringify({
      href: "https://badseo.test/gone",
      statusCode: 404,
    }),
  },
  {
    id: "issue-4",
    pageUrl: "https://badseo.test/contact",
    issueType: "broken-internal-link",
    severity: "warning",
    detailsJson: JSON.stringify({
      href: "https://badseo.test/missing",
      statusCode: 404,
    }),
  },
];

const pageRows = [
  {
    id: "page-1",
    url: "https://badseo.test/",
    statusCode: 200,
    redirectUrl: null,
    title: null,
    metaDescription: "A deliberately broken site",
    h1Count: 1,
    wordCount: 420,
    imagesTotal: 2,
    imagesMissingAlt: 0,
    fetchClass: "ok" as const,
    responseTimeMs: 120,
    isIndexable: true,
    crawlDepth: 0,
    inSitemap: true,
    internalLinkCount: 3,
    missingTitle: true,
  },
  {
    id: "page-2",
    url: "https://badseo.test/thin-content",
    statusCode: 200,
    redirectUrl: null,
    title: "Thin page",
    metaDescription: "Thin content",
    h1Count: 1,
    wordCount: 18,
    imagesTotal: 0,
    imagesMissingAlt: 0,
    fetchClass: "ok" as const,
    responseTimeMs: 95,
    isIndexable: true,
    crawlDepth: 1,
    inSitemap: true,
    internalLinkCount: 1,
    missingTitle: false,
  },
  {
    id: "page-3",
    url: "https://badseo.test/broken-link",
    statusCode: 200,
    redirectUrl: null,
    title: "Broken links",
    metaDescription: "Links to missing pages",
    h1Count: 1,
    wordCount: 180,
    imagesTotal: 1,
    imagesMissingAlt: 1,
    fetchClass: "ok" as const,
    responseTimeMs: 140,
    isIndexable: true,
    crawlDepth: 1,
    inSitemap: true,
    internalLinkCount: 2,
    missingTitle: false,
  },
];

export function getFixtureAuditStatus(): Awaited<
  ReturnType<typeof AuditService.getStatus>
> {
  return status();
}

export function getFixtureAuditSummary(): Awaited<
  ReturnType<typeof AuditResultsService.getSummary>
> {
  return {
    audit: {
      ...status(),
      config,
    },
    pageCount: pageRows.length,
    issueCount: issueRows.length,
    issueGroups: [
      { issueType: "missing-title", severity: "critical", count: 2 },
      { issueType: "broken-internal-link", severity: "warning", count: 2 },
    ] as Awaited<
      ReturnType<typeof AuditResultsService.getSummary>
    >["issueGroups"],
    fetchClassCounts: { ok: 3, blocked: 0, rate_limited: 0, error: 0 },
    averageResponseMs: 118,
    canonicalHost: "badseo.test",
    lighthouse: [],
  };
}

export function getFixtureAuditIssues(input: {
  issueType?: string;
  page?: number;
  pageSize?: number;
}): Awaited<ReturnType<typeof AuditResultsService.getIssues>> {
  const filtered = input.issueType
    ? issueRows.filter((row) => row.issueType === input.issueType)
    : issueRows;
  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? filtered.length;
  return filtered.slice((page - 1) * pageSize, page * pageSize);
}

export function getFixtureAuditPages(input: {
  query?: string;
  page?: number;
  pageSize?: number;
}): Awaited<ReturnType<typeof AuditResultsService.getPages>> {
  const query = input.query?.trim().toLowerCase();
  const filtered = query
    ? pageRows.filter((row) => row.url.toLowerCase().includes(query))
    : pageRows;
  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? filtered.length;
  return {
    rows: filtered.slice((page - 1) * pageSize, page * pageSize),
    totalCount: filtered.length,
  };
}

export function getFixtureAuditHistory(): Awaited<
  ReturnType<typeof AuditService.getHistory>
> {
  return [
    {
      id: FIXTURE_AUDIT_ID,
      trigger: AuditTrigger.Manual,
      scheduledFor: null,
      startUrl,
      status: AuditStatus.Completed,
      pagesCrawled: 3,
      pagesTotal: 3,
      ranLighthouse: false,
      renderedJavaScript: false,
      startedAt,
      completedAt,
    },
  ];
}

export function getFixtureAuditSchedule(): Awaited<
  ReturnType<typeof getSchedule>
> {
  return {
    schedule: null,
    domain: "badseo.test",
    paused: false,
    canRunLighthouse: false,
    tier: "self_hosted" as const,
    capacity: null,
  };
}
