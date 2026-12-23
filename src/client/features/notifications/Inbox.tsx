import { translateCurrent, useT, currentLocale } from "@/client/lib/i18n";
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  TrendUpIcon,
  TrendDownIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { Btn } from "@/client/components/optic";
import {
  getNotifications,
  type getNotificationStatus,
  markNotificationsRead,
} from "@/serverFunctions/notifications";
import { NotificationKind } from "@/shared/notifications";
import { captureClientEvent } from "@/client/lib/posthog";

type Page = Awaited<ReturnType<typeof getNotifications>>;
type Item = Page["items"][number];

function headline(item: Item) {
  if (item.kind !== NotificationKind.Audit) {
    const direction = item.kind === NotificationKind.Win ? "grew" : "fell";
    return translateCurrent("Google clicks {arg0} {arg1}%", {
      arg0: translateCurrent(direction),
      arg1: item.percent.toLocaleString(currentLocale()),
    });
  }
  const count = item.affectedPages;
  const pages =
    count === 1
      ? translateCurrent("{count} page", {
          count: count.toLocaleString(currentLocale()),
        })
      : translateCurrent("{count} pages", {
          count: count.toLocaleString(currentLocale()),
        });
  switch (item.issueType) {
    case "noindex-page":
      return translateCurrent("{arg0} now {arg1} noindex", {
        arg0: pages,
        arg1: translateCurrent(count === 1 ? "uses" : "use"),
      });
    case "missing-title":
      return translateCurrent("Missing {arg0} on {arg1}", {
        arg0: translateCurrent(count === 1 ? "title" : "titles"),
        arg1: pages,
      });
    case "server-error":
      return translateCurrent("Server errors on {arg0}", { arg0: pages });
    case "broken-internal-link":
      return translateCurrent("Broken links on {arg0}", { arg0: pages });
    default:
      return translateCurrent("New audit issues on {arg0}", { arg0: pages });
  }
}

function Row({ item, open }: { item: Item; open: () => void }) {
  const t = useT();
  const audit = item.kind === NotificationKind.Audit;
  const win = item.kind === NotificationKind.Win;
  const Icon = audit ? WarningCircleIcon : win ? TrendUpIcon : TrendDownIcon;
  const destination = audit
    ? ({
        to: "/p/$projectId/audit",
        search: {
          auditId: item.auditId,
          tab: "issues",
          issue: item.issueType ?? undefined,
        },
      } as const)
    : ({
        to: "/p/$projectId/search-performance",
        search: { range: "last_7_days", through: item.endDate },
      } as const);
  return (
    <li className="border-t border-(--o-line) hover:bg-(--o-hover)">
      <Link
        {...destination}
        params={{ projectId: item.projectId }}
        onClick={() => {
          captureClientEvent("notifications:open_report", { kind: item.kind });
          open();
        }}
        className="flex min-w-0 items-center gap-2.5 px-3.5 py-2 focus-visible:outline-offset-[-2px]"
      >
        <Icon size={13} className="shrink-0 text-(--o-ink-3)" aria-hidden />
        <span className="min-w-0 flex-1">
          <span
            className={`block text-[13px] leading-[18px] ${item.read ? "text-(--o-ink-2)" : "font-medium"}`}
          >
            {headline(item)}
          </span>
          <span
            className="block truncate text-xs leading-4 text-(--o-ink-3)"
            title={item.projectName}
          >
            {item.projectName}
          </span>
        </span>
        {!item.read && (
          <span className="size-1.5 shrink-0 rounded-full bg-(--o-accent-line)">
            <span className="sr-only">{t("Unread")}</span>
          </span>
        )}
      </Link>
    </li>
  );
}

export default function Inbox({
  header,
  loading,
  dismiss,
  status,
}: {
  header: (action: ReactNode) => ReactNode;
  loading: ReactNode;
  dismiss: () => void;
  status?: Awaited<ReturnType<typeof getNotificationStatus>>;
}) {
  const t = useT();
  const client = useQueryClient();
  const feed = useInfiniteQuery({
    queryKey: ["notifications", "list", status?.userId, status?.organizationId],
    initialPageParam: null as Page["next"],
    queryFn: ({ pageParam }) =>
      getNotifications({ data: { before: pageParam ?? undefined } }),
    getNextPageParam: (last) => last.next,
    gcTime: status ? 5 * 60_000 : 0,
    staleTime: status?.unread ? 0 : 30_000,
    retry: 1,
  });
  const mark = useMutation({
    mutationFn: (data: Parameters<typeof markNotificationsRead>[0]["data"]) =>
      markNotificationsRead({ data }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["notifications"] }),
  });
  if (feed.isPending) return loading;

  const items = feed.data?.pages.flatMap((p) => p.items) ?? [];
  const newest = items[0];
  function read(item: Item) {
    if (!item.read) mark.mutate({ id: item.id });
  }
  return (
    <>
      {header(
        newest && (status?.unread || items.some((item) => !item.read)) && (
          <Btn
            size="sm"
            variant="quiet"
            pending={mark.isPending}
            onClick={() => {
              captureClientEvent("notifications:mark_all_read");
              mark.mutate({
                through: { id: newest.id, createdAt: newest.createdAt },
              });
            }}
          >
            {t("Mark all as read")}
          </Btn>
        ),
      )}
      <div className="min-h-0 overflow-y-auto overscroll-contain">
        {mark.isError && (
          <p role="alert" className="px-4 py-1 text-xs text-(--o-bad)">
            {t("Couldn’t save read status. Try again.")}
          </p>
        )}
        {feed.isLoadingError ? (
          <div className="p-4">
            {t("Couldn’t load notifications.")}{" "}
            <Btn size="sm" onClick={() => void feed.refetch()}>
              {t("Try again")}
            </Btn>
          </div>
        ) : !newest ? (
          <p className="border-t border-(--o-line) p-4">
            {t("No updates yet")}
          </p>
        ) : (
          <>
            <ul>
              {items.map((item) => (
                <Row
                  key={item.id}
                  item={item}
                  open={() => {
                    read(item);
                    dismiss();
                  }}
                />
              ))}
            </ul>
            {feed.hasNextPage && (
              <div className="px-3 py-2">
                <Btn
                  size="sm"
                  pending={feed.isFetchingNextPage}
                  onClick={() => void feed.fetchNextPage()}
                >
                  {feed.isFetchNextPageError ? t("Try again") : t("Load more")}
                </Btn>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
