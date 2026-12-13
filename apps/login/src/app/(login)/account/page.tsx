// Tijorat+ fork: "My account" (src/tijorat/account, TIJORAT_FORK.md).
import { getServiceConfig } from "@/lib/server/service-url";
import { loadAccountData } from "@/tijorat/account/data";
import { AccountPage } from "@/tijorat/account/ui/account-page";
import { loadRecentAccounts } from "@/tijorat/recent/accounts";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function Page() {
  const result = await loadAccountData();
  if (result.kind === "signedOut") {
    redirect("/loginname");
  }
  if (result.kind === "mfaRequired") {
    // the login's second-factor check; on success it returns here via DEFAULT_REDIRECT_URI
    redirect("/mfa?" + new URLSearchParams(result.params));
  }
  // other accounts of this browser for the account switcher in the header
  const { serviceConfig } = getServiceConfig(await headers());
  const current = result.data.user.loginName.toLowerCase();
  const otherAccounts = (await loadRecentAccounts(serviceConfig, { limit: 6 })).filter(
    (account) => account.loginName.toLowerCase() !== current,
  );
  return <AccountPage data={result.data} otherAccounts={otherAccounts} />;
}
