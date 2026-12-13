import { clsx } from "clsx";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";
import { humanErrorKey } from "../errors/humanize";

function Icon({ tone }: { tone: "alert" | "info" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="mt-px size-[18px] shrink-0"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      {tone === "alert" ? (
        <path d="M12 7.5v5.5M12 16.5v.01" strokeLinecap="round" />
      ) : (
        <path d="M12 11v5.5M12 7.5v.01" strokeLinecap="round" />
      )}
    </svg>
  );
}

/**
 * The upstream Alert in Tijorat+ colours, used on every screen. A fixed English error string from
 * upstream is replaced by a sentence the user can act on (src/tijorat/errors/humanize.ts).
 * Hook in src/components/alert.tsx; it works in server and client components alike.
 */
export function TijoratAlert({ tone, children }: { tone: "alert" | "info"; children: ReactNode }) {
  const t = useTranslations("tijorat.errors");
  const key = typeof children === "string" ? humanErrorKey(children) : undefined;

  return (
    <div
      role={tone === "alert" ? "alert" : "status"}
      className={clsx(
        "flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-[13.5px] leading-snug font-medium",
        tone === "alert"
          ? "border-[color-mix(in_srgb,var(--tj-error)_35%,transparent)] bg-[color-mix(in_srgb,var(--tj-error)_8%,transparent)] text-[var(--tj-error-ink)]"
          : "border-[var(--tj-hairline)] bg-[var(--tj-mist)] text-[var(--tj-ink-2)]",
      )}
    >
      <Icon tone={tone} />
      <span className="w-full">{key ? t(key) : children}</span>
    </div>
  );
}
