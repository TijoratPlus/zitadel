"use client";

import { clsx } from "clsx";
import { ChangeEvent, forwardRef, InputHTMLAttributes, ReactNode, useId, useRef } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> & {
  label: string;
  error?: ReactNode;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

/** Spaces, dashes and line breaks that come with a code copied from an email or SMS. */
export function normalizeCode(value: string): string {
  return value.replace(/[\s\-‐-―]/g, "");
}

/** A pasted or autofilled code arrives in one input event; typing adds one character at a time. */
export function isWholeCodeInserted(previous: string, next: string): boolean {
  return next.length >= 6 && next.length - previous.length >= 4;
}

/**
 * The one-time code field of the Tijorat+ login: one large field instead of separate boxes,
 * because code lengths differ (6 letters and digits for email, 8 digits for OTP by email or SMS,
 * 6 for an authenticator app) and an admin can change them.
 *
 * It stays a single real input, so react-hook-form's register, browser and SMS autofill
 * (autocomplete="one-time-code") and paste keep working. A pasted or autofilled code is cleaned
 * of spaces and dashes and submitted right away by pressing the form's own submit button, which
 * runs the upstream form's handler.
 */
export const TijoratCodeField = forwardRef<HTMLInputElement, Props>(
  ({ label, error, id, className, onChange, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const previous = useRef("");

    function handleChange(event: ChangeEvent<HTMLInputElement>) {
      const raw = event.target.value;
      const value = normalizeCode(raw);
      if (value !== raw) {
        event.target.value = value;
      }
      const wholeCode = isWholeCodeInserted(previous.current, value);
      previous.current = value;
      onChange?.(event);

      if (wholeCode) {
        const form = event.target.form;
        // after react-hook-form has validated the new value and enabled the button
        window.setTimeout(() => {
          form?.querySelector<HTMLButtonElement>('button[type="submit"]:not([disabled])')?.click();
        }, 60);
      }
    }

    return (
      <div className={clsx("tj-code-field grid gap-1.5", className)}>
        <label htmlFor={inputId} className="tj-label">
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          type="text"
          inputMode="text"
          autoComplete="one-time-code"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          maxLength={32}
          aria-invalid={error ? true : undefined}
          className="tj-code-input w-full"
          onChange={handleChange}
          {...props}
        />
        {error && <p className="text-[12.5px] font-medium text-[var(--tj-error-ink)]">{error}</p>}
      </div>
    );
  },
);
TijoratCodeField.displayName = "TijoratCodeField";
