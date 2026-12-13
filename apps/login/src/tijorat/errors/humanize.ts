/**
 * Upstream returns some errors as fixed English strings instead of translated texts (for example
 * "Could not get session cookie" or "Failed to authenticate: You had 2 password attempts.").
 * These keys under tijorat.errors replace them with a sentence a person can act on; any other
 * text is shown unchanged, because it already comes from the (Tijorat+ reworded) locale files.
 */
export type HumanErrorKey = "sessionLost" | "wrongPassword" | "unsafeRedirect" | "returnFailed" | "tryAgain";

const PATTERNS: Array<[RegExp, HumanErrorKey]> = [
  [/^Failed to authenticate: You had \d+ password attempts?\.?$/i, "wrongPassword"],
  [/^Unsafe redirect URI was blocked$/i, "unsafeRedirect"],
  [/^Authentication completed but navigation failed$|^Invalid request ID format$|^No samlRequest found$/i, "returnFailed"],
  [
    /^(Could not (get|load) session( cookie)?|Could not get host|Session not found or invalid|No active session found|Invalid session for linking|Could not determine user from session)$/i,
    "sessionLost",
  ],
  [
    /^(An error occurred!?|Unknown error occurred|Unexpected response from IDP flow|Could not (create session|create registration link|set password|start IDP flow|start LDAP identity provider flow|skip MFA and continue)|User not found( in the system)?|Either sessionId or userId must be provided|No username or password provided|external_idp_taken)$/i,
    "tryAgain",
  ],
];

export function humanErrorKey(message: string): HumanErrorKey | undefined {
  const text = message.trim();
  return PATTERNS.find(([pattern]) => pattern.test(text))?.[1];
}
