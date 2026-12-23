import { useT, currentLocale } from "@/client/lib/i18n";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TerminalWindowIcon, PlugsIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  ConfirmAction,
  DataGrid,
  type GridColumn,
  SectionMessage,
} from "@/client/components/optic";
import { useOrganizations } from "@/client/features/settings/useOrganizations";
import { captureClientEvent } from "@/client/lib/posthog";
import {
  listMcpConnections,
  revokeMcpConnection,
} from "@/serverFunctions/mcp-connections";
import { GhostMessage, LoadError, Section } from "./optic/layout";

type McpConnection = Awaited<ReturnType<typeof listMcpConnections>>[number];

export function McpConnectionsSettings() {
  const t = useT();
  const queryClient = useQueryClient();
  const [disconnecting, setDisconnecting] = useState<McpConnection | null>(
    null,
  );
  const { hasMultiple: showOrganization, organizationName } =
    useOrganizations();

  const connectionsQuery = useQuery({
    queryKey: ["mcpConnections"],
    queryFn: () => listMcpConnections(),
  });

  const disconnectMutation = useMutation({
    mutationFn: (connection: McpConnection) =>
      revokeMcpConnection({
        data:
          connection.kind === "oauth"
            ? { kind: "oauth", grantId: connection.id }
            : {
                kind: "stripe",
                organizationId: connection.organizationId,
                stripeAccountId: connection.stripeAccountId,
              },
      }),
    onSuccess: (_, connection) => {
      captureClientEvent("mcp:connection_revoked", { kind: connection.kind });
      toast.success(t("Agent disconnected"));
      setDisconnecting(null);
      void queryClient.invalidateQueries({ queryKey: ["mcpConnections"] });
    },
  });

  const columns: GridColumn<McpConnection>[] = [
    {
      id: "client",
      header: t("Client"),
      width: "minmax(180px, 1fr)",
      cell: (connection) => (
        <span className="o-ws-strong">{connection.clientName}</span>
      ),
    },
    ...(showOrganization
      ? [
          {
            id: "organization",
            header: t("Organization"),
            width: "minmax(140px, 0.8fr)",
            hideBelow: 560,
            cell: (connection: McpConnection) => (
              <span className="o-ws-muted">
                {organizationName(connection.organizationId) ?? "—"}
              </span>
            ),
          },
        ]
      : []),
    {
      id: "connected",
      header: t("Connected"),
      width: "120px",
      cell: (connection) => (
        <span className="o-ws-muted">
          {new Date(connection.createdAt).toLocaleDateString(currentLocale())}
        </span>
      ),
    },
  ];

  return (
    <Section
      title={t("Connected agents")}
      count={connectionsQuery.data?.length || undefined}
      description={t(
        "AI clients signed in to OpenSEO with OAuth or added through Stripe Projects.",
      )}
      flush
    >
      {connectionsQuery.isPending ? (
        <GhostMessage label={t("Loading connected agents")} />
      ) : connectionsQuery.data === undefined ? (
        <LoadError
          error={connectionsQuery.error}
          fallback={t("We couldn't load your connected agents.")}
          onRetry={() => void connectionsQuery.refetch()}
          retrying={connectionsQuery.isFetching}
        />
      ) : connectionsQuery.data.length === 0 ? (
        <SectionMessage
          compact
          icon={TerminalWindowIcon}
          title={t("No agents connected yet")}
        >
          {t("Agents you sign in from Agent setup show up here.")}
        </SectionMessage>
      ) : (
        <DataGrid
          label={t("Connected agents")}
          columns={columns}
          rows={connectionsQuery.data}
          getRowId={(connection) => connection.id}
          actionsWidth="48px"
          rowActions={(connection) => (
            <button
              type="button"
              className="o-btn o-btn-quiet o-sm o-icon-btn o-ws-quiet-danger"
              aria-label={t("Disconnect {arg0}", {
                arg0: connection.clientName,
              })}
              title={t("Disconnect")}
              onClick={() => setDisconnecting(connection)}
            >
              <PlugsIcon aria-hidden />
            </button>
          )}
        />
      )}

      {disconnecting ? (
        <ConfirmAction
          title={t("Disconnect “{arg0}”?", { arg0: disconnecting.clientName })}
          confirmLabel={t("Disconnect")}
          pending={disconnectMutation.isPending}
          onClose={() => setDisconnecting(null)}
          onConfirm={() => disconnectMutation.mutate(disconnecting)}
        >
          {disconnecting.kind === "oauth"
            ? t("It will have to sign in to OpenSEO again.")
            : t(
                "Stripe can't create new keys, and the keys it created stop working. Run stripe projects add openseo/api to connect again.",
              )}
        </ConfirmAction>
      ) : null}
    </Section>
  );
}
