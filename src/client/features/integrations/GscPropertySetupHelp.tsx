import { useT } from "@/client/lib/i18n";
import { Btn, btnClass } from "@/client/components/optic";
import { Note } from "@/client/features/settings/optic/layout";
import type { GooglePickerAccount } from "./GooglePropertyPicker";

export function GscPropertySetupHelp({
  accounts,
}: {
  accounts: GooglePickerAccount[];
}) {
  const t = useT();
  return (
    <Note>
      <h2 className="font-medium">{t("We couldn’t find your website")}</h2>
      <p className="break-words">
        {t("We checked")}{" "}
        {accounts
          .map(
            (account) =>
              account.email ??
              t("Google account · {arg0}", {
                arg0: account.accountId.slice(-6),
              }),
          )
          .join(", ")}
        .
      </p>
      <p>
        {t(
          "Add your site to Search Console, or ask whoever manages it to give",
        )}
        {accounts.length === 1 ? t("this account") : t("one of these accounts")}{" "}
        {t("access.")}
      </p>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        <a
          href="https://search.google.com/search-console"
          target="_blank"
          rel="noopener noreferrer"
          className="o-ws-link"
        >
          {t("Open Search Console ↗")}
        </a>
        <a
          href="https://openseo.so/blogs/google-search-console-setup"
          target="_blank"
          rel="noopener noreferrer"
          className="o-ws-link"
        >
          {t("Setup guide")}
        </a>
      </div>
    </Note>
  );
}

/**
 * With no website to choose, refreshing is the way forward, and switching
 * accounts the alternative. Viewers who can only manage accounts switch them
 * in the account list instead.
 */
export function GscSetupActions({
  busy,
  linking,
  manageAccountsUrl,
  canSwitchAccount,
  onRetry,
  onReconnect,
}: {
  busy: boolean;
  linking: boolean;
  /** Where the account is switched instead, behind Every App. */
  manageAccountsUrl: string | null;
  canSwitchAccount: boolean;
  onRetry: () => void;
  onReconnect: () => void;
}) {
  const t = useT();
  return (
    <>
      <Btn variant="primary" size="sm" onClick={onRetry} disabled={busy}>
        {t("Refresh")}
      </Btn>
      {!canSwitchAccount ? null : manageAccountsUrl ? (
        <a
          href={manageAccountsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={btnClass("quiet", "sm")}
        >
          {t("Use a different Google account ↗")}
        </a>
      ) : (
        <Btn
          variant="quiet"
          size="sm"
          onClick={onReconnect}
          disabled={busy}
          pending={linking}
        >
          {linking ? t("Opening Google…") : t("Use a different Google account")}
        </Btn>
      )}
    </>
  );
}

export function hasNoGscWebsites(
  accounts: GooglePickerAccount[],
  loading: boolean,
  error: boolean,
) {
  return (
    !loading &&
    !error &&
    accounts.length > 0 &&
    accounts.every(
      (account) =>
        !account.requiresReconnect &&
        !account.unavailable &&
        account.properties.length === 0,
    )
  );
}
