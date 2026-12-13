// TIJORAT: implementation only; the Server Actions are the wrappers in src/lib/actions/tijorat-sign-in.ts
import "server-only";

import { continueWithSession } from "@/lib/actions/session";
import { getSessionCookieById } from "@/lib/server/cookies";
import { getServiceConfig } from "@/lib/server/service-url";
import { hasVerifiedPrimaryFactor } from "@/lib/server/session";
import { getSession } from "@/lib/server/zitadel";
import { headers } from "next/headers";
import { rememberSelection } from "./selection";

type ContinueResult = Awaited<ReturnType<typeof continueWithSession>>;

/**
 * "Continue as …" on the sign-in screen: upstream's continueWithSession (which checks the session
 * against the signed cookie and its factors), and on success the account becomes the current one
 * for "My account". With an app request nothing is remembered: the app's flow decides.
 */
export async function continueAsAccount(command: { sessionId: string; requestId?: string }): Promise<ContinueResult> {
  const result = await continueWithSession(command);
  if (!command.requestId && result && "redirect" in result && result.redirect) {
    await rememberSelection(command.sessionId);
  }
  return result;
}

/**
 * The account switcher on "My account": makes another signed-in account of this browser the
 * current one. Only a session from the signed cookie with a verified first factor qualifies;
 * anything else answers needsSignIn and the page sends the person to sign in.
 */
export async function switchAccount(command: { sessionId: string }): Promise<{ ok: true } | { needsSignIn: true }> {
  const cookie = await getSessionCookieById({ sessionId: command.sessionId }).catch(() => undefined);
  if (!cookie) {
    return { needsSignIn: true };
  }
  const { serviceConfig } = getServiceConfig(await headers());
  const response = await getSession({ serviceConfig, sessionId: cookie.id, sessionToken: cookie.token }).catch(
    () => undefined,
  );
  if (!response?.session || !hasVerifiedPrimaryFactor(response.session).valid) {
    return { needsSignIn: true };
  }
  await rememberSelection(cookie.id);
  return { ok: true };
}
