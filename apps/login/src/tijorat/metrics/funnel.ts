import { metrics } from "@opentelemetry/api";
import type { NextRequest } from "next/server";
import { isTijoratBrand } from "../config";

/**
 * Login funnel for Tijorat+: how many people reach each screen. Comparing neighbouring steps shows
 * where people give up (e.g. many reach "verifyEmail", few reach "signedIn"). Exported through
 * the login's OpenTelemetry setup (src/instrumentation.node.ts, OTEL_METRICS_EXPORTER) next to
 * upstream's login_auth_* counters.
 *
 *   tijorat_login_step_views_total{step="signIn"|"password"|...}
 */

const meter = metrics.getMeter(process.env.OTEL_SERVICE_NAME || "zitadel-login");
const stepViews = meter.createCounter("tijorat_login_step_views_total", {
  description: "Tijorat+ login screens opened, by funnel step",
});

// Longest prefix first: /password/set must not count as /password.
const STEPS: [prefix: string, step: string][] = [
  ["/login", "start"],
  ["/loginname", "signIn"],
  ["/accounts", "chooseAccount"],
  ["/register", "register"],
  ["/verify", "verifyEmail"],
  ["/password/set", "passwordReset"],
  ["/password/change", "passwordChange"],
  ["/password", "password"],
  ["/passkey/offer", "passkeyOffer"],
  ["/passkey/set", "passkeySetup"],
  ["/passkey", "passkey"],
  ["/otp", "otp"],
  ["/u2f", "securityKey"],
  ["/mfa/set", "mfaSetup"],
  ["/mfa", "mfa"],
  ["/authenticator/set", "authenticatorSetup"],
  ["/idp", "externalIdp"],
  ["/signedin", "signedIn"],
  ["/account", "account"],
  ["/logout", "logout"],
  ["/device", "device"],
];

/** The funnel step a path belongs to, or undefined for anything that is not a login screen. */
export function funnelStep(pathname: string): string | undefined {
  let best: [string, string] | undefined;
  for (const entry of STEPS) {
    const [prefix] = entry;
    if ((pathname === prefix || pathname.startsWith(prefix + "/")) && (!best || prefix.length > best[0].length)) {
      best = entry;
    }
  }
  return best?.[1];
}

/** Prefetches are the router guessing, not a person opening the screen. */
function isPrefetch(request: NextRequest): boolean {
  const headers = request.headers;
  return (
    headers.has("next-router-prefetch") ||
    headers.get("purpose") === "prefetch" ||
    headers.get("sec-purpose")?.includes("prefetch") === true
  );
}

/** Called from src/proxy.ts for every request; counts page opens only. Never throws. */
export function recordFunnelView(request: NextRequest): void {
  if (!isTijoratBrand() || request.method !== "GET" || isPrefetch(request)) {
    return;
  }
  const step = funnelStep(request.nextUrl.pathname);
  if (!step) {
    return;
  }
  try {
    stepViews.add(1, { step });
  } catch {
    // metrics must never break sign-in
  }
}
