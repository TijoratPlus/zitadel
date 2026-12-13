"use client";

import type { TextInputProps } from "@/components/input";
import { forwardRef } from "react";
import { TijoratCodeField } from "./code-field";
import { TjField } from "./field";

type Props = Omit<TextInputProps, "suffix" | "success" | "roundness">;

/**
 * The upstream TextInput in Tijorat+ style, used on every screen the fork has not rewritten
 * (password, password reset and change, OTP, MFA, LDAP, device code). One-time codes get the
 * large code field, passwords the show/hide button. Hook in src/components/input.tsx.
 */
export const TijoratTextInput = forwardRef<HTMLInputElement, Props>(({ label, required, ...props }, ref) => {
  const shownLabel = required ? `${label} *` : label;
  if (props.autoComplete === "one-time-code") {
    return <TijoratCodeField ref={ref} label={shownLabel} required={required} {...props} />;
  }
  return <TjField ref={ref} label={shownLabel} required={required} revealable={props.type === "password"} {...props} />;
});
TijoratTextInput.displayName = "TijoratTextInput";
