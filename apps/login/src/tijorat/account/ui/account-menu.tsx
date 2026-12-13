"use client";

import { Spinner } from "@/components/spinner";
import * as accountActions from "@/lib/actions/tijorat-account";
import { switchAccount } from "@/lib/actions/tijorat-sign-in";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { RecentAccount } from "../../recent/accounts";

export function initials(name: string): string {
  const parts = name.split(/[\s@.]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-[var(--tj-brand)] font-semibold text-white ${
        size === "sm" ? "size-8 text-[12.5px]" : "size-9 text-[13px]"
      }`}
    >
      {initials(name)}
    </span>
  );
}

const itemBase =
  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] transition-colors hover:bg-[var(--tj-mist)] focus-visible:bg-[var(--tj-mist)] focus-visible:outline-none disabled:opacity-60";
const itemClass = `${itemBase} text-[var(--tj-ink-1)]`;

/** Signs out of this account (all its sessions in this browser) and goes back to sign-in. */
export function useSignOut() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  async function signOut() {
    setSigningOut(true);
    await accountActions.signOut().catch(() => undefined);
    router.push("/loginname");
  }
  return { signOut, signingOut };
}

/**
 * The account menu in the header of "My account", as in Google and upstream's account chooser:
 * who is signed in, the other accounts of this browser (one click to switch), "Sign in with
 * another account" and "Sign out".
 */
export function AccountMenu({
  name,
  email,
  otherAccounts,
}: {
  name: string;
  email: string;
  otherAccounts: RecentAccount[];
}) {
  const t = useTranslations("tijorat.account.menu");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string>();
  const { signOut, signingOut } = useSignOut();
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function signInAs(loginName: string) {
    router.push("/loginname?" + new URLSearchParams({ loginName, submit: "true" }));
  }

  async function pick(account: RecentAccount) {
    if (!account.active) {
      signInAs(account.loginName);
      return;
    }
    setBusy(account.sessionId);
    const result = await switchAccount({ sessionId: account.sessionId }).catch(() => ({ needsSignIn: true as const }));
    if ("ok" in result) {
      setOpen(false);
      setBusy(undefined);
      router.refresh();
    } else {
      signInAs(account.loginName);
    }
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={t("label")}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center rounded-full p-0.5 ring-[var(--tj-brand)] transition-shadow hover:ring-2 focus-visible:ring-2 focus-visible:outline-none"
        data-testid="account-menu-button"
      >
        <Avatar name={name} size="sm" />
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-30 mt-2 w-[min(320px,calc(100vw-24px))] rounded-2xl border border-[var(--tj-hairline)] bg-[var(--tj-surface)] p-2 shadow-xl"
          data-testid="account-menu"
        >
          <div className="flex items-center gap-3 px-3 pt-2 pb-3">
            <Avatar name={name} />
            <div className="min-w-0">
              <p className="truncate text-[14.5px] font-semibold text-[var(--tj-ink-1)]">{name}</p>
              {email && <p className="truncate text-[12.5px] text-[var(--tj-ink-3)]">{email}</p>}
            </div>
          </div>

          {otherAccounts.length > 0 && (
            <div className="border-t border-[var(--tj-hairline)] pt-2 pb-1">
              <p className="px-3 pb-1 text-[12px] font-semibold text-[var(--tj-ink-3)]">{t("switchTo")}</p>
              {otherAccounts.map((account) => {
                const label = account.displayName || account.loginName;
                return (
                  <button
                    key={account.sessionId}
                    type="button"
                    role="menuitem"
                    onClick={() => pick(account)}
                    disabled={!!busy || signingOut}
                    className={itemClass}
                    data-testid="switch-account"
                  >
                    <Avatar name={label} size="sm" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-medium">{label}</span>
                      <span className="truncate text-[12px] text-[var(--tj-ink-3)]">
                        {account.active ? account.displayName && account.loginName : t("needsPassword")}
                      </span>
                    </span>
                    {busy === account.sessionId && <Spinner className="h-4 w-4" />}
                  </button>
                );
              })}
            </div>
          )}

          <div className="border-t border-[var(--tj-hairline)] pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => router.push("/loginname")}
              disabled={signingOut}
              className={itemClass}
              data-testid="add-account"
            >
              <span aria-hidden="true" className="grid size-8 place-items-center text-[18px] text-[var(--tj-ink-2)]">
                +
              </span>
              {t("otherAccount")}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={signOut}
              disabled={signingOut}
              className={`${itemBase} text-[var(--tj-error-ink)]`}
              data-testid="menu-sign-out"
            >
              <span aria-hidden="true" className="grid size-8 place-items-center">
                {signingOut ? (
                  <Spinner className="h-4 w-4" />
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-[18px]">
                    <path
                      d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
              {t("signOut")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
