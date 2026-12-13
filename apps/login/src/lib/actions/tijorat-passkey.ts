"use server";

// TIJORAT: Server Actions of the Tijorat+ passkey offer (src/tijorat/passkey).
// Every export here is a public endpoint: each one derives the user and session from the signed
// cookie inside its implementation in src/tijorat/passkey/actions.ts, never from its arguments.
import * as impl from "@/tijorat/passkey/actions";

export async function continueAfterPasskeyOffer(
  ...args: Parameters<typeof impl.continueAfterPasskeyOffer>
): Promise<Awaited<ReturnType<typeof impl.continueAfterPasskeyOffer>>> {
  return impl.continueAfterPasskeyOffer(...args);
}
