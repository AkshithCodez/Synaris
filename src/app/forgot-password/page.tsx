import { AuthShell } from "@/components/auth/shell";
import { ForgotPasswordForm } from "./form";

export default function ForgotPasswordPage() {
  return (
    <AuthShell>
      <ForgotPasswordForm />
    </AuthShell>
  );
}
