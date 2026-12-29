import type { ReactNode } from "react";
import { Brand } from "@/components/brand";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.06fr_1fr]">
      <div className="landscape relative flex h-[clamp(180px,30svh,320px)] flex-col justify-between px-6 pt-[max(20px,env(safe-area-inset-top))] lg:h-auto lg:min-h-[680px] lg:p-12 xl:p-16">
        <Brand />
        <div className="hidden lg:block">
          <div className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[.2em] text-[#ddccff] uppercase">
            <span className="h-px w-8 bg-accent" />
            Fitness RPG
          </div>
          <p className="font-display text-[clamp(2rem,3.3vw,4rem)] leading-[1.05] font-bold tracking-tight">
            Real training.
            <br />
            Shared adventures.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 pt-6 pb-12 lg:p-14">
        <section className="w-full max-w-[420px]">{children}</section>
      </div>
    </main>
  );
}
