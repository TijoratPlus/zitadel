"use client";

import { Alert } from "@/components/alert";
import { Spinner } from "@/components/spinner";
import { sendLoginname } from "@/lib/actions/loginname";
import { handleServerActionResponse } from "@/lib/client-utils";
import { useSettledAction } from "@/lib/settled-action";
import { LoginSettings } from "@zitadel/proto/zitadel/settings/v2/login_settings_pb";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import type { RecentAccount } from "../recent/accounts";
import { TijoratRecentAccounts } from "../recent/recent-accounts";
import { TjButton } from "../ui/button";
import { TjField } from "../ui/field";

type Inputs = { loginName: string };

type Props = {
  loginName: string | undefined;
  requestId: string | undefined;
  loginSettings: LoginSettings | undefined;
  organization?: string;
  defaultOrganization?: string;
  suffix?: string;
  submit: boolean;
  allowRegister: boolean;
  /** Accounts this browser signed in with before (src/tijorat/recent). */
  recentAccounts?: RecentAccount[];
};

/**
 * Tijorat+ sign-in, step one: the email (or login name), "Continue as …" for accounts this browser
 * knows, and a visible "Create account" button. Upstream's sendLoginname decides the next step
 * (password, passkey, IdP, invite, registration), so the password and "Forgot password?" live on
 * the password step, where the account is already known (src/tijorat/forms/password-form.tsx).
 * Replaces UsernameForm on /loginname (hook in src/app/(login)/loginname/page.tsx).
 */
export function TijoratSignInForm({
  loginName,
  requestId,
  loginSettings,
  organization,
  defaultOrganization,
  suffix,
  submit,
  allowRegister,
  recentAccounts = [],
}: Props) {
  const t = useTranslations("tijorat.signIn");
  const tLogin = useTranslations("loginname");
  const router = useRouter();
  const runAction = useSettledAction();
  const { register, handleSubmit, getValues, formState } = useForm<Inputs>({
    mode: "onChange",
    defaultValues: { loginName: loginName ?? "" },
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);

  async function identify(value: string) {
    if (pending.current) {
      return;
    }
    pending.current = true;
    setError("");
    setLoading(true);
    try {
      const res = await runAction(() =>
        sendLoginname({ loginName: value, organization, defaultOrganization, requestId, suffix }),
      );
      handleServerActionResponse(res, router, setError);
    } catch {
      setError(tLogin("errors.internalError"));
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }

  // A login hint with submit=true keeps the upstream behaviour: identify the user right away.
  const hinted = useRef(false);
  useEffect(() => {
    if (submit && loginName && !hinted.current) {
      hinted.current = true;
      identify(loginName);
    }
  });

  function goToRegister() {
    const params = new URLSearchParams();
    if (organization) params.set("organization", organization);
    if (requestId) params.set("requestId", requestId);
    const typed = getValues("loginName").trim();
    if (typed.includes("@")) params.set("email", typed);
    router.push("/register?" + params);
  }

  let loginLabel = tLogin("labels.loginname");
  if (loginSettings?.disableLoginWithEmail && loginSettings?.disableLoginWithPhone) {
    loginLabel = tLogin("labels.username");
  } else if (loginSettings?.disableLoginWithEmail) {
    loginLabel = tLogin("labels.usernameOrPhoneNumber");
  } else if (loginSettings?.disableLoginWithPhone) {
    loginLabel = tLogin("labels.usernameOrEmail");
  }

  return (
    <>
      <TijoratRecentAccounts accounts={recentAccounts} requestId={requestId} onSignInAgain={identify} onError={setError} />
      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((values) => identify(values.loginName.trim()))}
        noValidate
      >
        <TjField
          label={loginLabel}
          type="text"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoFocus={!recentAccounts.length}
          placeholder={t("loginPlaceholder")}
          data-testid="username-text-input"
          {...register("loginName", { required: tLogin("required.loginName") })}
        />

        {error && (
          <div data-testid="error">
            <Alert>{error}</Alert>
          </div>
        )}

        <TjButton type="submit" className="mt-1" disabled={loading || !formState.isValid} data-testid="submit-button">
          {loading && <Spinner className="h-5 w-5" />}
          {t("continue")}
        </TjButton>
      </form>

      {allowRegister && (
        <div className="mt-6 flex flex-col gap-3">
          <div className="flex items-center gap-3 text-[12px] text-[var(--tj-ink-3)]">
            <span className="h-px flex-1 bg-[var(--tj-hairline)]" />
            {t("noAccount")}
            <span className="h-px flex-1 bg-[var(--tj-hairline)]" />
          </div>
          <TjButton variant="outline" onClick={goToRegister} disabled={loading} data-testid="register-button">
            {t("createAccount")}
          </TjButton>
        </div>
      )}
    </>
  );
}
