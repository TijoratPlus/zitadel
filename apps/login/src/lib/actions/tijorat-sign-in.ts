"use server";

// TIJORAT: Server Actions of the Tijorat+ account choice (src/tijorat/recent).
// Every export here is a public endpoint: each one takes the session from the signed `sessions`
// cookie and checks it with ZITADEL inside its implementation in src/tijorat/recent/actions.ts.
import * as impl from "@/tijorat/recent/actions";

export async function continueAsAccount(
  ...args: Parameters<typeof impl.continueAsAccount>
): Promise<Awaited<ReturnType<typeof impl.continueAsAccount>>> {
  return impl.continueAsAccount(...args);
}

export async function switchAccount(
  ...args: Parameters<typeof impl.switchAccount>
): Promise<Awaited<ReturnType<typeof impl.switchAccount>>> {
  return impl.switchAccount(...args);
}
