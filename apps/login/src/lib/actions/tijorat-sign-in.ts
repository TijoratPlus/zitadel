"use server";

// TIJORAT: Server Actions of the Tijorat+ sign-in form (src/tijorat/forms).
// Every export here is a public endpoint: each one derives the user and session from the signed
// cookie inside its implementation in src/tijorat/forms/sign-in.ts, never from its arguments.
import * as impl from "@/tijorat/forms/sign-in";

export async function signInWithPassword(
  ...args: Parameters<typeof impl.signInWithPassword>
): Promise<Awaited<ReturnType<typeof impl.signInWithPassword>>> {
  return impl.signInWithPassword(...args);
}

export async function requestPasswordReset(
  ...args: Parameters<typeof impl.requestPasswordReset>
): Promise<Awaited<ReturnType<typeof impl.requestPasswordReset>>> {
  return impl.requestPasswordReset(...args);
}
