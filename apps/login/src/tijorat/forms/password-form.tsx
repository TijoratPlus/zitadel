"use client";

import { Alert, AlertType } from "@/components/alert";
import { Spinner } from "@/components/spinner";
import { resetPassword, sendPassword } from "@/lib/actions/password";
import { handleServerActionResponse } from "@/lib/client-utils";
import { useSettledAction } from "@/lib/settled-action";
import { create } from "@zitadel/client";
import { ChecksSchema } from "@zitadel/proto/zitadel/session/v2/session_service_pb";
import { LoginSettings } from "@zitadel/proto/zitadel/settings/v2/login_settings_pb";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { TjButton, TjLinkButton } from "../ui/button";
import { TjField } from "../ui/field";

type Inputs = { password: string };

type Props = {
  loginSettings: LoginSettings | undefined;
  loginName: string;
  organization?: string;
  defaultOrganization?: string;
  requestId?: string;
};

/**
 * Tijorat+ sign-in, step two: the password of the account chosen on /loginname, with "Forgot
 * password?" always available because the account is known here. Same actions as upstream's
 * PasswordForm (sendPassword, resetPassword), so MFA, password change, email verification, lockout
 * and the passkey offer behave as upstream. Replaces PasswordForm on /password (hook in
 * src/app/(login)/password/page.tsx).
 */
export function TijoratPasswordForm({ loginSettings, loginName, organization, defaultOrganization, requestId }: Props) {
  const t = useTranslations("password");
  const tSignIn = useTranslations("tijorat.signIn");
  const router = useRouter();
  const runAction = useSettledAction();
  const { register, handleSubmit, formState } = useForm<Inputs>({ mode: "onChange" });
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  function params(extra?: Record<string, string>) {
    const query = new URLSearchParams(extra);
    if (organization) query.set("organization", organization);
    if (requestId) query.set("requestId", requestId);
    return query;
  }

  async function submitPassword(values: Inputs) {
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const response = await runAction(() =>
        sendPassword({
          loginName,
          organization,
          defaultOrganization,
          requestId,
          checks: create(ChecksSchema, { password: { password: values.password } }),
        }),
      );
      handleServerActionResponse(response, router, setError);
    } catch {
      setError(t("verify.errors.couldNotVerifyPassword"));
    } finally {
      setLoading(false);
    }
  }

  async function forgotPassword() {
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const response = await resetPassword({ loginName, organization, defaultOrganization, requestId });
      if (response && "error" in response && response.error) {
        setError(response.error as string);
        return;
      }
      setInfo(t("verify.info.passwordResetSent"));
      router.push("/password/set?" + params({ loginName }));
    } catch {
      setError(t("errors.couldNotSendResetLink"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(submitPassword)} noValidate>
      {/* lets password managers save the login name with the password */}
      <input type="hidden" name="username" autoComplete="username" value={loginName} />
      <TjField
        label={tSignIn("passwordLabel")}
        type="password"
        revealable
        autoFocus
        autoComplete="current-password"
        data-testid="password-text-input"
        labelAside={
          !loginSettings?.hidePasswordReset && (
            <TjLinkButton className="text-[12.5px]" onClick={forgotPassword} disabled={loading} data-testid="reset-button">
              {tSignIn("forgot")}
            </TjLinkButton>
          )
        }
        {...register("password", { required: t("verify.required.password") })}
      />

      {error && (
        <div data-testid="error">
          <Alert>{error}</Alert>
        </div>
      )}
      {info && <Alert type={AlertType.INFO}>{info}</Alert>}

      <TjButton type="submit" className="mt-1" disabled={loading || !formState.isValid} data-testid="submit-button">
        {loading && <Spinner className="h-5 w-5" />}
        {tSignIn("submit")}
      </TjButton>
      <TjButton
        variant="outline"
        onClick={() => router.push("/loginname?" + params())}
        disabled={loading}
        data-testid="other-account-button"
      >
        {tSignIn("otherAccount")}
      </TjButton>
    </form>
  );
}
