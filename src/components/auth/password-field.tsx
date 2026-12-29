"use client";
import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Check, X } from "lucide-react";
import { evaluatePasswordStrength } from "@/lib/auth-validation";
import { cn } from "@/lib/utils";

const barColors = [
  "bg-secondary",
  "bg-destructive",
  "bg-amber-400",
  "bg-[#75b6ff]",
  "bg-[#62df98]",
] as const;

export function PasswordField({
  id,
  name,
  label,
  autoComplete,
  placeholder = "Enter password",
  value,
  onChange,
  showStrength = false,
  required = true,
  minLength,
  maxLength = 128,
}: {
  id: string;
  name: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  placeholder?: string;
  value?: string;
  onChange?: (val: string) => void;
  showStrength?: boolean;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
}) {
  const [visible, setVisible] = useState(false);
  const [internal, setInternal] = useState("");
  const current = value ?? internal;
  const strength = showStrength ? evaluatePasswordStrength(current) : null;

  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="relative mt-2">
        <LockKeyhole
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
          size={19}
        />
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required={required}
          minLength={minLength}
          maxLength={maxLength}
          placeholder={placeholder}
          value={current}
          onChange={(e) => {
            if (onChange) onChange(e.target.value);
            else setInternal(e.target.value);
          }}
          aria-describedby={strength ? `${id}-strength` : undefined}
          className="h-14 w-full rounded-xl border border-border bg-card pr-14 pl-12 text-base placeholder:text-[#938fa7] focus:border-accent"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute top-1/2 right-1.5 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          {visible ? (
            <EyeOff size={18} aria-hidden />
          ) : (
            <Eye size={18} aria-hidden />
          )}
        </button>
      </div>
      {strength && current.length > 0 && (
        <div
          id={`${id}-strength`}
          aria-live="polite"
          className="mt-3 space-y-2 rounded-xl border border-secondary bg-card/60 p-3 text-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Password strength</span>
            <span className="font-semibold text-foreground">
              {strength.label}
            </span>
          </div>
          <div className="flex gap-1.5" aria-hidden>
            {[1, 2, 3, 4].map((level) => (
              <span
                key={level}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors",
                  strength.score >= level
                    ? barColors[strength.score]
                    : "bg-secondary",
                )}
              />
            ))}
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-muted-foreground">
            {[
              { ok: strength.checks.length, text: "8+ characters" },
              {
                ok: strength.checks.lower || strength.checks.upper,
                text: "Contains letter",
              },
              { ok: strength.checks.digit, text: "Contains number" },
              { ok: strength.checks.symbol, text: "Symbol (recommended)" },
            ].map(({ ok, text }) => (
              <li
                key={text}
                className={cn(
                  "flex items-center gap-1.5",
                  ok && "text-[#62df98]",
                )}
              >
                {ok ? (
                  <Check size={13} aria-hidden />
                ) : (
                  <X size={13} aria-hidden className="text-muted-foreground" />
                )}
                {text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
