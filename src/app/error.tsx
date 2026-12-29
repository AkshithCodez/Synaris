"use client";
import { ErrorState } from "@/components/ui/states";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-content-center">
      <ErrorState retry={reset} />
    </main>
  );
}
