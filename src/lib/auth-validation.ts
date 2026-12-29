export const RESEND_COOLDOWN_SECONDS = 60;

export const RESERVED_USERNAMES = new Set([
  "admin",
  "administrator",
  "synaris",
  "support",
  "system",
  "root",
  "moderator",
  "mod",
  "official",
  "staff",
  "security",
  "help",
  "api",
  "auth",
  "login",
  "signup",
  "verify",
  "reset",
  "forgot",
  "onboarding",
  "profile",
  "settings",
  "account",
  "null",
  "undefined",
  "me",
  "home",
  "train",
  "progress",
  "play",
  "nutrition",
  "device",
]);

const AUTH_ROUTES = [
  "/login",
  "/signup",
  "/verify-email",
  "/forgot-password",
  "/auth/callback",
  "/auth/google",
];

export function isReservedUsername(username: string): boolean {
  return RESERVED_USERNAMES.has(username.trim().toLowerCase());
}

export function validateEmail(raw: string): string | null {
  const email = raw.trim().toLowerCase();
  if (!email || email.length > 254 || !/^\S+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return "Enter a valid email address.";
  }
  return null;
}

export type PasswordChecks = {
  length: boolean;
  lower: boolean;
  upper: boolean;
  digit: boolean;
  symbol: boolean;
};

export type PasswordStrength = {
  score: 0 | 1 | 2 | 3 | 4;
  label: "Too short" | "Weak" | "Fair" | "Good" | "Strong";
  checks: PasswordChecks;
};

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const checks: PasswordChecks = {
    length: password.length >= 8,
    lower: /[a-z]/.test(password),
    upper: /[A-Z]/.test(password),
    digit: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };
  if (!password) {
    return { score: 0, label: "Too short", checks };
  }
  if (!checks.length) {
    return { score: 1, label: "Weak", checks };
  }
  let points = 0;
  if (password.length >= 12) points += 1;
  if (checks.lower && checks.upper) points += 1;
  if (checks.digit) points += 1;
  if (checks.symbol) points += 1;

  if (points <= 1) return { score: 1, label: "Weak", checks };
  if (points === 2) return { score: 2, label: "Fair", checks };
  if (points === 3) return { score: 3, label: "Good", checks };
  return { score: 4, label: "Strong", checks };
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return "Use at least 8 characters for your password.";
  }
  if (password.length > 128) {
    return "Password must be 128 characters or fewer.";
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Include at least one letter and one number in your password.";
  }
  return null;
}

export function safeRedirectPath(
  raw: string | null | undefined,
  fallback = "/",
): string {
  if (!raw || typeof raw !== "string") return fallback;
  const candidate = raw.trim();
  if (
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(candidate)
  ) {
    return fallback;
  }
  try {
    const parsed = new URL(candidate, "https://synaris.local");
    if (parsed.origin !== "https://synaris.local") return fallback;
    if (
      AUTH_ROUTES.some(
        (route) =>
          parsed.pathname === route || parsed.pathname.startsWith(route + "/"),
      )
    ) {
      return fallback;
    }
    return parsed.pathname + parsed.search + parsed.hash;
  } catch {
    return fallback;
  }
}

export function getAuthCallbackUrl(origin: string, nextPath?: string): string {
  const base = origin.replace(/\/+$/, "");
  const url = new URL("/auth/callback", base);
  const safe = nextPath ? safeRedirectPath(nextPath, "") : "";
  if (safe) url.searchParams.set("next", safe);
  return url.toString();
}

export function getOAuthErrorMessage(code: string | null | undefined): string {
  switch (code) {
    case "access_denied":
    case "cancelled":
      return "Google sign-in was cancelled. You can try again anytime.";
    case "signup_disabled":
      return "New account registration is currently closed. Access is limited to invited members.";
    case "config":
      return "Sign-in needs a Supabase connection. See the setup guide in the repository.";
    case "oauth_start":
      return "Could not start Google sign-in. Please try again.";
    case "invalid_callback":
    case "exchange_failed":
      return "That sign-in link expired or could not be verified. Please try again.";
    default:
      return "Authentication could not be completed. Please try again.";
  }
}
