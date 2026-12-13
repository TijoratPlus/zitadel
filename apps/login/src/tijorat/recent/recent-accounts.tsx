"use client";

import { Spinner } from "@/components/spinner";
import { continueAsAccount } from "@/lib/actions/tijorat-sign-in";
import { handleServerActionResponse } from "@/lib/client-utils";
import { useSettledAction } from "@/lib/settled-action";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { RecentAccount } from "./accounts";

function initials(account: RecentAccount): string {
  const source = account.displayName?.trim() || account.loginName;
  const parts = source.split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : source.slice(0, 1);
  return letters.toUpperCase();
}

type Props = {
  accounts: RecentAccount[];
  requestId?: string;
  /** An account that needs its password again: the form continues with its login name. */
  onSignInAgain: (loginName: string) => void;
  onError: (message: string) => void;
};

/**
 * "Continue as …" above the sign-in form. An account with a live session finishes the sign-in in
 * one click (continueAsAccount: upstream's continueWithSession, which checks the session against
 * the signed cookie, and the account becomes the current one for "My account"). Any other account
 * goes straight on to its password step.
 */
export function TijoratRecentAccounts({ accounts, requestId, onSignInAgain, onError }: Props) {
  const t = useTranslations("tijorat.recent");
  const router = useRouter();
  const runAction = useSettledAction();
  const [busy, setBusy] = useState<string>();
  const pending = useRef(false);

  if (!accounts.length) {
    return null;
  }

  async function pick(account: RecentAccount) {
    if (!account.active) {
      onSignInAgain(account.loginName);
      return;
    }
    // one request at a time: a second click would complete the same auth request twice
    if (pending.current) {
      return;
    }
    pending.current = true;
    setBusy(account.sessionId);
    try {
      const response = await runAction(() => continueAsAccount({ sessionId: account.sessionId, requestId }));
      // the session ended in the meantime: fall back to the password instead of showing an error
      if (!response || ("error" in response && response.error)) {
        onSignInAgain(account.loginName);
      } else {
        handleServerActionResponse(response, router, onError);
      }
    } catch {
      onSignInAgain(account.loginName);
    } finally {
      pending.current = false;
      setBusy(undefined);
    }
  }

  return (
    <div className="mb-6 flex flex-col gap-2" data-testid="recent-accounts">
      <p className="text-[13px] font-semibold text-[var(--tj-ink-2)]">{t("title")}</p>
      {accounts.map((account) => (
        <button
          key={account.sessionId}
          type="button"
          onClick={() => pick(account)}
          disabled={!!busy}
          data-testid="recent-account"
          className="flex w-full items-center gap-3 rounded-xl border border-[var(--tj-hairline)] bg-[var(--tj-surface)] px-3 py-2.5 text-left transition-colors hover:border-[var(--tj-brand)] hover:bg-[var(--tj-mist)] disabled:opacity-60"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--tj-mist)] text-[13px] font-bold text-[var(--tj-brand-ink)]">
            {initials(account)}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[14px] font-semibold text-[var(--tj-ink-1)]">
              {account.active
                ? t("continueAs", { name: account.displayName || account.loginName })
                : account.displayName || account.loginName}
            </span>
            <span className="truncate text-[12.5px] text-[var(--tj-ink-3)]">
              {account.displayName ? account.loginName : null}
              {account.displayName && !account.active ? " · " : null}
              {!account.active ? t("needsPassword") : null}
            </span>
          </span>
          {busy === account.sessionId ? (
            <Spinner className="h-4 w-4" />
          ) : (
            <span aria-hidden="true" className="text-[var(--tj-ink-3)]">
              ›
            </span>
          )}
        </button>
      ))}
      <div className="mt-2 flex items-center gap-3 text-[12px] text-[var(--tj-ink-3)]">
        <span className="h-px flex-1 bg-[var(--tj-hairline)]" />
        {t("otherAccount")}
        <span className="h-px flex-1 bg-[var(--tj-hairline)]" />
      </div>
    </div>
  );
}
