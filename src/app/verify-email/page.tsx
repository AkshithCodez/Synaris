import { AuthShell } from "@/components/auth/shell";
import { VerifyEmailForm } from "./form";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const email = typeof params.email === "string" ? params.email.trim() : "";

  return (
    <AuthShell>
      <VerifyEmailForm initialEmail={email} />
    </AuthShell>
  );
}
