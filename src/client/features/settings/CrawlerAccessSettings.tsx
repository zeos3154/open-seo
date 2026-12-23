import { translateCurrent, useT, currentLocale } from "@/client/lib/i18n";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TrashIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  Btn,
  ConfirmAction,
  DataGrid,
  type GridColumn,
} from "@/client/components/optic";
import {
  CrawlerAccessForm,
  crawlerCredentialsQueryKey,
} from "@/client/features/crawler-access/CrawlerAccessForm";
import {
  deleteCrawlerCredential,
  listCrawlerCredentials,
} from "@/serverFunctions/crawlerAccess";
import { isCrawlerAccessExpired } from "@/shared/crawler-access";
import { LoadError, Section } from "./optic/layout";

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString(currentLocale());

type Credential = Awaited<ReturnType<typeof listCrawlerCredentials>>[number];

const COLUMNS: GridColumn<Credential>[] = [
  {
    id: "host",
    get header() {
      return translateCurrent("Domain");
    },
    width: "minmax(180px, 1fr)",
    cell: (credential) => <span className="o-ws-mono">{credential.host}</span>,
  },
  {
    id: "type",
    get header() {
      return translateCurrent("Type");
    },
    width: "150px",
    hideBelow: 560,
    cell: () => (
      <span className="o-ws-muted">
        {translateCurrent("Shopify signature")}
      </span>
    ),
  },
  {
    id: "added",
    get header() {
      return translateCurrent("Added");
    },
    width: "110px",
    hideBelow: 640,
    cell: (credential) => (
      <span className="o-ws-muted">{formatDate(credential.createdAt)}</span>
    ),
  },
  {
    id: "expires",
    get header() {
      return translateCurrent("Expires");
    },
    width: "150px",
    cell: (credential) =>
      isCrawlerAccessExpired(credential.expiresAt) ? (
        <span className="o-ws-status" data-tone="bad">
          {translateCurrent("Expired")}
          {credential.expiresAt ? ` ${formatDate(credential.expiresAt)}` : ""}
        </span>
      ) : (
        <span className="o-ws-muted">
          {credential.expiresAt
            ? formatDate(credential.expiresAt)
            : translateCurrent("Unknown")}
        </span>
      ),
  },
];

/**
 * Shopify crawler-access signatures saved on this project. The audit crawler
 * replays them per host, and other projects in the organization that audit
 * the same host pick them up too.
 */
export function CrawlerAccessSettings({ projectId }: { projectId: string }) {
  const t = useT();
  const queryClient = useQueryClient();
  const [isAdding, setIsAdding] = useState(false);
  const [removing, setRemoving] = useState<Credential | null>(null);

  const credentialsQuery = useQuery({
    queryKey: crawlerCredentialsQueryKey,
    queryFn: () => listCrawlerCredentials(),
    select: (rows) => rows.filter((row) => row.projectId === projectId),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteCrawlerCredential({ data: { id } }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: crawlerCredentialsQueryKey,
      });
      setRemoving(null);
      toast.success(t("Crawler access removed"));
    },
  });

  const credentials = credentialsQuery.data ?? [];
  const hasBody =
    isAdding || credentialsQuery.isError || credentials.length > 0;

  return (
    <Section
      title={t("Shopify")}
      description={t("Let the audit crawler through Shopify's bot protection.")}
      actions={
        <Btn size="sm" onClick={() => setIsAdding((value) => !value)}>
          {isAdding ? t("Cancel") : t("Connect")}
        </Btn>
      }
      flush
    >
      {hasBody ? (
        <>
          {isAdding ? (
            <div className="o-ws-shopify-form">
              <p className="o-ws-muted">
                {t(
                  "Paste the signature you created in Shopify admin under Online Store → Preferences → Crawler access. Every audit of that domain in your organization sends it with each request.",
                )}
              </p>
              <CrawlerAccessForm
                projectId={projectId}
                initialHost=""
                onSaved={() => setIsAdding(false)}
              />
            </div>
          ) : null}
          {credentialsQuery.isError ? (
            <LoadError
              error={credentialsQuery.error}
              fallback={t("We couldn't load your crawler access.")}
              onRetry={() => void credentialsQuery.refetch()}
              retrying={credentialsQuery.isFetching}
            />
          ) : credentials.length > 0 ? (
            <DataGrid
              label={t("Shopify crawler access")}
              columns={COLUMNS}
              rows={credentials}
              getRowId={(credential) => credential.id}
              actionsWidth="48px"
              rowActions={(credential) => (
                <button
                  type="button"
                  className="o-btn o-btn-quiet o-sm o-icon-btn"
                  aria-label={t("Remove crawler access for {arg0}", {
                    arg0: credential.host,
                  })}
                  title={t("Remove")}
                  disabled={deleteMutation.isPending}
                  onClick={() => setRemoving(credential)}
                >
                  <TrashIcon aria-hidden />
                </button>
              )}
            />
          ) : null}
        </>
      ) : null}
      {removing ? (
        <ConfirmAction
          title={t("Remove crawler access for {arg0}?", {
            arg0: removing.host,
          })}
          confirmLabel={t("Remove")}
          pending={deleteMutation.isPending}
          onClose={() => setRemoving(null)}
          onConfirm={() => deleteMutation.mutate(removing.id)}
        >
          {t("Audits of")} {removing.host}{" "}
          {t(
            "stop sending this signature, so Shopify may block the crawler again.",
          )}
        </ConfirmAction>
      ) : null}
    </Section>
  );
}
