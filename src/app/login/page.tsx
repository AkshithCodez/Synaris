import { redirect } from "next/navigation";
import { currentUser } from "@/lib/supabase";
import { flags } from "@/lib/config";
import { getOAuthErrorMessage, safeRedirectPath } from "@/lib/auth-validation";
import { AuthShell } from "@/components/auth/shell";
import { LoginForm } from "./form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = safeRedirectPath(
    typeof params.next === "string" ? params.next : undefined,
    "/",
  );
  if (await currentUser()) redirect(next);

  const errorCode = typeof params.error === "string" ? params.error : undefined;
  const initialError = errorCode ? getOAuthErrorMessage(errorCode) : undefined;

  return (
    <AuthShell>
      <LoginForm
        allowSignup={flags.allowSignup}
        next={next}
        initialError={initialError}
      />
    </AuthShell>
  );
}
