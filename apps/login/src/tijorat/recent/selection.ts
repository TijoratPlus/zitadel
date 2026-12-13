import "server-only";

import { cookies } from "next/headers";

/**
 * Which signed-in account the person last picked ("Continue as …", the account switcher).
 * Upstream treats the session with the newest change as the current one, and continuing with an
 * older session does not change it, so without this a switch back to another account would land
 * on the newest one again.
 *
 * The cookie only names a session id: every reader still takes the session from the signed
 * `sessions` cookie and checks it with ZITADEL, so a forged value can only pick among the
 * browser's own sessions.
 */
export const SELECTED_ACCOUNT_COOKIE = "tj-account";

export type Selection = { sessionId: string; at: number };

export function parseSelection(value: string | undefined): Selection | undefined {
  const match = value?.match(/^([A-Za-z0-9_-]{1,200})\.(\d{10,16})$/);
  return match ? { sessionId: match[1], at: Number(match[2]) } : undefined;
}

/**
 * The picked session wins until any session changes after the pick: signing in again (a new
 * session, a password check, a second factor) makes that session the current one, as upstream.
 */
export function selectionWins(selection: Selection | undefined, mostRecentChangeTs: string | undefined): boolean {
  return !!selection && selection.at >= Number(mostRecentChangeTs || 0);
}

export async function readSelection(): Promise<Selection | undefined> {
  return parseSelection((await cookies()).get(SELECTED_ACCOUNT_COOKIE)?.value);
}

export async function rememberSelection(sessionId: string): Promise<void> {
  (await cookies()).set({
    name: SELECTED_ACCOUNT_COOKIE,
    value: `${sessionId}.${Date.now()}`,
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  });
}
