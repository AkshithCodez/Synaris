import { redirect } from "next/navigation";
import { currentUser } from "@/lib/supabase";
import { Brand } from "@/components/brand";
import { LoginForm } from "./form";
import { flags } from "@/lib/config";
export default async function LoginPage() {
  if (await currentUser()) redirect("/");
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.06fr_1fr]">
      <div className="landscape relative flex h-[clamp(215px,35svh,350px)] flex-col justify-between px-6 pt-[max(20px,env(safe-area-inset-top))] lg:h-auto lg:min-h-[680px] lg:p-12 xl:p-16">
        <Brand />
        <div className="hidden lg:block">
          <div className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[.2em] text-[#ddccff]">
            <span className="h-px w-8 bg-accent" />
            Fitness RPG
          </div>
          <p className="font-display text-[clamp(2rem,3.3vw,4rem)] font-bold leading-[1.05] tracking-tight">
            Real training.
            <br />
            Shared adventures.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 pt-5 pb-12 lg:p-14">
        <LoginForm allowSignup={flags.allowSignup} />
      </div>
    </main>
  );
}
