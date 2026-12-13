"use server";

// TIJORAT: Server Actions of the Tijorat+ "My account" page (src/tijorat/account).
// Every export here is a public endpoint: each one derives the user and session from the signed
// cookie inside its implementation in src/tijorat/account/actions.ts, never from its arguments.
import * as impl from "@/tijorat/account/actions";

export async function updateProfile(
  ...args: Parameters<typeof impl.updateProfile>
): Promise<Awaited<ReturnType<typeof impl.updateProfile>>> {
  return impl.updateProfile(...args);
}

export async function startEmailChange(
  ...args: Parameters<typeof impl.startEmailChange>
): Promise<Awaited<ReturnType<typeof impl.startEmailChange>>> {
  return impl.startEmailChange(...args);
}

export async function confirmEmail(
  ...args: Parameters<typeof impl.confirmEmail>
): Promise<Awaited<ReturnType<typeof impl.confirmEmail>>> {
  return impl.confirmEmail(...args);
}

export async function resendEmailCode(
  ...args: Parameters<typeof impl.resendEmailCode>
): Promise<Awaited<ReturnType<typeof impl.resendEmailCode>>> {
  return impl.resendEmailCode(...args);
}

export async function startPhoneChange(
  ...args: Parameters<typeof impl.startPhoneChange>
): Promise<Awaited<ReturnType<typeof impl.startPhoneChange>>> {
  return impl.startPhoneChange(...args);
}

export async function confirmPhone(
  ...args: Parameters<typeof impl.confirmPhone>
): Promise<Awaited<ReturnType<typeof impl.confirmPhone>>> {
  return impl.confirmPhone(...args);
}

export async function removePhone(
  ...args: Parameters<typeof impl.removePhone>
): Promise<Awaited<ReturnType<typeof impl.removePhone>>> {
  return impl.removePhone(...args);
}

export async function changePassword(
  ...args: Parameters<typeof impl.changePassword>
): Promise<Awaited<ReturnType<typeof impl.changePassword>>> {
  return impl.changePassword(...args);
}

export async function beginPasskey(
  ...args: Parameters<typeof impl.beginPasskey>
): Promise<Awaited<ReturnType<typeof impl.beginPasskey>>> {
  return impl.beginPasskey(...args);
}

export async function finishPasskey(
  ...args: Parameters<typeof impl.finishPasskey>
): Promise<Awaited<ReturnType<typeof impl.finishPasskey>>> {
  return impl.finishPasskey(...args);
}

export async function removePasskey(
  ...args: Parameters<typeof impl.removePasskey>
): Promise<Awaited<ReturnType<typeof impl.removePasskey>>> {
  return impl.removePasskey(...args);
}

export async function beginU2F(
  ...args: Parameters<typeof impl.beginU2F>
): Promise<Awaited<ReturnType<typeof impl.beginU2F>>> {
  return impl.beginU2F(...args);
}

export async function finishU2F(
  ...args: Parameters<typeof impl.finishU2F>
): Promise<Awaited<ReturnType<typeof impl.finishU2F>>> {
  return impl.finishU2F(...args);
}

export async function removeU2F(
  ...args: Parameters<typeof impl.removeU2F>
): Promise<Awaited<ReturnType<typeof impl.removeU2F>>> {
  return impl.removeU2F(...args);
}

export async function beginTotp(
  ...args: Parameters<typeof impl.beginTotp>
): Promise<Awaited<ReturnType<typeof impl.beginTotp>>> {
  return impl.beginTotp(...args);
}

export async function finishTotp(
  ...args: Parameters<typeof impl.finishTotp>
): Promise<Awaited<ReturnType<typeof impl.finishTotp>>> {
  return impl.finishTotp(...args);
}

export async function enableOtp(
  ...args: Parameters<typeof impl.enableOtp>
): Promise<Awaited<ReturnType<typeof impl.enableOtp>>> {
  return impl.enableOtp(...args);
}

export async function disableOtp(
  ...args: Parameters<typeof impl.disableOtp>
): Promise<Awaited<ReturnType<typeof impl.disableOtp>>> {
  return impl.disableOtp(...args);
}

export async function reauthWithPassword(
  ...args: Parameters<typeof impl.reauthWithPassword>
): Promise<Awaited<ReturnType<typeof impl.reauthWithPassword>>> {
  return impl.reauthWithPassword(...args);
}

export async function beginReauthPasskey(
  ...args: Parameters<typeof impl.beginReauthPasskey>
): Promise<Awaited<ReturnType<typeof impl.beginReauthPasskey>>> {
  return impl.beginReauthPasskey(...args);
}

export async function finishReauthPasskey(
  ...args: Parameters<typeof impl.finishReauthPasskey>
): Promise<Awaited<ReturnType<typeof impl.finishReauthPasskey>>> {
  return impl.finishReauthPasskey(...args);
}

export async function signOutOtherSessions(
  ...args: Parameters<typeof impl.signOutOtherSessions>
): Promise<Awaited<ReturnType<typeof impl.signOutOtherSessions>>> {
  return impl.signOutOtherSessions(...args);
}

export async function signOut(...args: Parameters<typeof impl.signOut>): Promise<Awaited<ReturnType<typeof impl.signOut>>> {
  return impl.signOut(...args);
}
