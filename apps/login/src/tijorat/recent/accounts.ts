import "server-only";

import { getAllSessions } from "@/lib/server/cookies";
import { listSessions, ServiceConfig } from "@/lib/server/zitadel";
import { timestampDate } from "@zitadel/client";
import { Session } from "@zitadel/proto/zitadel/session/v2/session_pb";

/** An account this browser signed in with before, offered as "Continue as …" on the sign-in screen. */
export type RecentAccount = {
  sessionId: string;
  loginName: string;
  displayName?: string;
  /** The session still holds a verified first factor: one click finishes the sign-in. */
  active: boolean;
};

function isActive(session: Session | undefined, now: Date): boolean {
  if (!session) {
    return false;
  }
  const factors = session.factors;
  const verified = !!(factors?.password?.verifiedAt || factors?.webAuthN?.verifiedAt || factors?.intent?.verifiedAt);
  const notExpired = session.expirationDate ? timestampDate(session.expirationDate) > now : true;
  return verified && notExpired;
}

type Options = {
  /** The auth request being answered, if an app started this sign-in. */
  requestId?: string;
  /** Only accounts of this organization (the app's org scope). */
  organization?: string;
  limit?: number;
};

/**
 * The accounts in this browser's signed `sessions` cookie, newest first, one entry per login name.
 * The same source as upstream's /accounts page, so nothing is shown that the browser did not
 * already hold. A failed lookup gives an empty list: the plain sign-in form still works.
 *
 * With a requestId no account is `active`: upstream sends a request here only when an existing
 * session must not simply be reused (prompt=login, max_age, an org scope the sessions do not fit),
 * so the account only fills in the login name and the password is asked again.
 */
export async function loadRecentAccounts(
  serviceConfig: ServiceConfig,
  { requestId, organization, limit = 3 }: Options = {},
): Promise<RecentAccount[]> {
  try {
    const cookies = (await getAllSessions()).filter(
      (cookie) => cookie.id && cookie.loginName && (!organization || cookie.organization === organization),
    );
    if (!cookies.length) {
      return [];
    }
    const response = await listSessions({ serviceConfig, ids: cookies.map((cookie) => cookie.id) });
    const byId = new Map((response?.sessions ?? []).map((session) => [session.id, session]));
    const now = new Date();

    const seen = new Set<string>();
    return [...cookies]
      .sort((a, b) => Number(b.changeTs || 0) - Number(a.changeTs || 0))
      .filter((cookie) => {
        const key = cookie.loginName.toLowerCase();
        if (seen.has(key)) {
          return false;
        }
        seen.add(key);
        return true;
      })
      .slice(0, limit)
      .map((cookie) => {
        const session = byId.get(cookie.id);
        return {
          sessionId: cookie.id,
          loginName: session?.factors?.user?.loginName || cookie.loginName,
          displayName: session?.factors?.user?.displayName || undefined,
          active: !requestId && isActive(session, now),
        };
      });
  } catch {
    return [];
  }
}
