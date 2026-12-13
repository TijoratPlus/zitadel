import { getTranslations } from "next-intl/server";
import Link from "next/link";

const LINK = "inline-flex h-10 w-full items-center justify-center rounded-xl px-4 text-[15px] font-bold transition-colors";
const SOLID = `${LINK} bg-[var(--tj-brand-solid)] text-white shadow-[var(--tj-shadow-brand)] hover:bg-[var(--tj-brand-solid-hover)]`;
const OUTLINE = `${LINK} border-[1.5px] border-[color-mix(in_srgb,var(--tj-brand)_40%,transparent)] text-[var(--tj-brand-ink)] hover:bg-[var(--tj-mist)]`;

/**
 * The next step on a page that otherwise ends in nothing to press: after signing out, sign in
 * again; after signing in without an app to return to, open "My account".
 * Hooks in src/app/(login)/logout/done/page.tsx and src/app/(login)/signedin/page.tsx.
 */
export async function TijoratNextStep({ after }: { after: "signedOut" | "signedIn" }) {
  const t = await getTranslations("tijorat.nextStep");
  if (after === "signedOut") {
    return (
      <div className="mt-6 grid gap-3">
        <Link href="/loginname" className={SOLID} data-testid="sign-in-again">
          {t("signInAgain")}
        </Link>
      </div>
    );
  }
  return (
    <div className="mt-6 grid gap-3">
      <Link href="/account" className={SOLID} data-testid="open-account">
        {t("openAccount")}
      </Link>
      <Link href="/logout" className={OUTLINE}>
        {t("signOut")}
      </Link>
    </div>
  );
}
