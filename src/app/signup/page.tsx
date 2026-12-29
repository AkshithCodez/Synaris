import { redirect } from "next/navigation";
import { currentUser } from "@/lib/supabase";
import { flags } from "@/lib/config";
import { AuthShell } from "@/components/auth/shell";
import { SignUpForm } from "./form";

export default async function SignUpPage() {
  if (await currentUser()) redirect("/");
  return (
    <AuthShell>
      <SignUpForm allowSignup={flags.allowSignup} />
    </AuthShell>
  );
}
