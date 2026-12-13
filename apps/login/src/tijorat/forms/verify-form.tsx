"use client";

import { Alert, AlertType } from "@/components/alert";
import { Spinner } from "@/components/spinner";
import { resendVerification, sendVerification } from "@/lib/actions/verify";
import { handleServerActionResponse } from "@/lib/client-utils";
import { UNKNOWN_USER_ID } from "@/lib/constants";
import { useSettledAction } from "@/lib/settled-action";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { TjButton, TjLinkButton } from "../ui/button";
import { TijoratCodeField } from "../ui/code-field";
import { useCountdown } from "../ui/use-countdown";

/** Seconds before the code can be sent again: the first email is usually still on its way. */
export const RESEND_COOLDOWN_SECONDS = 60;

type Props = {
  userId: string;
  loginName?: string;
  organization?: string;
  code?: string;
  isInvite: boolean;
  requestId?: string;
  submit: boolean;
};

/**
 * Email verification in Tijorat+ style. Same actions and flow as the upstream VerifyForm, plus:
 * the address the code went to (so a typo is noticed), a hint about the spam folder and a
 * resend button with a countdown instead of a button that can be pressed again right away.
 * Replaces VerifyForm on /verify (hook in src/app/(login)/verify/page.tsx).
 */
export function TijoratVerifyForm({ userId, loginName, organization, requestId, code, isInvite, submit }: Props) {
  const router = useRouter();
  const runAction = useSettledAction();
  const t = useTranslations("verify");
  const tv = useTranslations("tijorat.verify");
  const { register, handleSubmit, formState } = useForm<{ code: string }>({
    mode: "onChange",
    defaultValues: { code: code ?? "" },
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resent, setResent] = useState(false);
  const cooldown = useCountdown(RESEND_COOLDOWN_SECONDS);
  const email = loginName?.includes("@") ? loginName : undefined;

  const verify = useCallback(
    async (value: { code: string }) => {
      setError("");
      setLoading(true);
      try {
        const response = await runAction(() =>
          sendVerification({ code: value.code, userId, isInvite, loginName, organization, requestId }),
        );
        handleServerActionResponse(response, router, setError);
      } catch {
        setError(t("errors.couldNotVerifyUser"));
      } finally {
        setLoading(false);
      }
    },
    [isInvite, userId, loginName, organization, requestId, router, runAction, t],
  );

  // a code from the link in the email is submitted right away, as upstream does
  const processedCode = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (submit && code && code !== processedCode.current) {
      processedCode.current = code;
      verify({ code });
    }
  }, [submit, code, verify]);

  async function resend() {
    setError("");
    setResent(false);
    setLoading(true);
    try {
      // no code goes out for the placeholder user that hides whether an account exists
      if (userId !== UNKNOWN_USER_ID) {
        const response = await resendVerification({ userId, isInvite, requestId });
        if (response && "error" in response && response.error) {
          setError(response.error);
          return;
        }
      } else {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
      setResent(true);
      cooldown.restart();
    } catch {
      setError(t("errors.couldNotResendEmail"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(verify)} noValidate>
      <p className="text-[14px] text-[var(--tj-ink-2)]" data-testid="verify-sent-to">
        {email
          ? tv.rich("sentTo", { email, b: (chunks) => <b className="text-[var(--tj-ink-1)]">{chunks}</b> })
          : tv("sentToAccount")}{" "}
        {tv("spamHint")}
      </p>

      <TijoratCodeField
        label={t("verify.labels.code")}
        autoFocus
        error={formState.errors.code?.message}
        data-testid="code-text-input"
        {...register("code", { required: t("verify.required.code") })}
      />

      {resent && (
        <Alert type={AlertType.INFO}>
          <span data-testid="code-resent">{tv("resent")}</span>
        </Alert>
      )}
      {error && (
        <div data-testid="error">
          <Alert>{error}</Alert>
        </div>
      )}

      <TjButton type="submit" disabled={loading || !formState.isValid} data-testid="submit-button">
        {loading && <Spinner className="h-5 w-5" />}
        {tv("submit")}
      </TjButton>

      <div className="flex items-center justify-between text-[14px]">
        <TjLinkButton onClick={() => router.back()} disabled={loading}>
          {tv("back")}
        </TjLinkButton>
        <TjLinkButton onClick={resend} disabled={loading || cooldown.seconds > 0} data-testid="resend-button">
          {cooldown.seconds > 0 ? tv("resendIn", { seconds: cooldown.seconds }) : tv("resend")}
        </TjLinkButton>
      </div>
    </form>
  );
}
