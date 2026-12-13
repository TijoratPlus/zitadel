import { Cookie, getMostRecentSessionCookie, getSessionCookieById } from "@/lib/server/cookies";
import { getServiceConfig } from "@/lib/server/service-url";
import { hasVerifiedPrimaryFactor } from "@/lib/server/session";
import { createServerTransport, getSession, ServiceConfig } from "@/lib/server/zitadel";
import { createSessionServiceClient, createUserServiceClient } from "@zitadel/client/v2";
import { Session } from "@zitadel/proto/zitadel/session/v2/session_pb";
import { headers } from "next/headers";
import "server-only";
import { readSelection, selectionWins } from "../recent/selection";

export type AccountContext = {
  serviceConfig: ServiceConfig;
  cookie: Cookie;
  session: Session;
  userId: string;
};

/**
 * The signed-in user of the account page: the account picked last ("Continue as …", the account
 * switcher; src/tijorat/recent/selection.ts), else the most recent session in the signed
 * `sessions` cookie. The session is checked with ZITADEL (GetSession with its token) and must carry
 * a verified primary factor; if the picked one does not, the most recent one is tried. An
 * identify-only or expired session gives undefined.
 */
export async function loadAccountContext(): Promise<AccountContext | undefined> {
  const { serviceConfig } = getServiceConfig(await headers());
  const mostRecent = await getMostRecentSessionCookie();
  if (!mostRecent) {
    return undefined;
  }
  const selection = await readSelection();
  const candidates: Cookie[] = [];
  if (selection && selection.sessionId !== mostRecent.id && selectionWins(selection, mostRecent.changeTs)) {
    const picked = await getSessionCookieById({ sessionId: selection.sessionId }).catch(() => undefined);
    if (picked) {
      candidates.push(picked);
    }
  }
  candidates.push(mostRecent);

  for (const cookie of candidates) {
    const response = await getSession({ serviceConfig, sessionId: cookie.id, sessionToken: cookie.token }).catch(
      () => undefined,
    );
    const session = response?.session;
    const userId = session?.factors?.user?.id;
    if (session && userId && hasVerifiedPrimaryFactor(session).valid) {
      return { serviceConfig, cookie, session, userId };
    }
  }
  return undefined;
}

/**
 * ZITADEL clients that act as the user: the session token is the bearer, so ZITADEL itself only
 * allows changes to that user ("self", internal/command/permission_checks.go). The login's own
 * service credentials are never used for account changes.
 */
export function selfServices({ cookie, serviceConfig }: AccountContext) {
  const transport = createServerTransport(cookie.token, serviceConfig);
  return { users: createUserServiceClient(transport), sessions: createSessionServiceClient(transport) };
}
