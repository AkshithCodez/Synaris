import { requireUser } from "@/lib/supabase";
import { AuthShell } from "@/components/auth/shell";
import { ResetPasswordForm } from "./form";

export default async function ResetPasswordPage() {
  await requireUser("/reset-password");
  return (
    <AuthShell>
      <ResetPasswordForm />
    </AuthShell>
  );
}
