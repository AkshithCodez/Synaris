import { LoaderCircle, type LucideIcon, TriangleAlert } from "lucide-react";
import { Button } from "./button";
export function Loading() {
  return (
    <div
      role="status"
      className="flex min-h-56 items-center justify-center gap-2"
    >
      <LoaderCircle className="animate-spin" aria-hidden />
      Loading…
    </div>
  );
}
export function EmptyState({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-auto flex max-w-lg flex-col items-center gap-4 px-6 py-12 text-center">
      <Icon className="text-accent" size={38} aria-hidden />
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      <div className="text-muted-foreground">{children}</div>
    </section>
  );
}
export function ErrorState({ retry }: { retry: () => void }) {
  return (
    <div role="alert">
      <EmptyState icon={TriangleAlert} title="Something went wrong">
        <p>Check your connection and try again.</p>
        <Button className="mt-6" onClick={retry}>
          Try again
        </Button>
      </EmptyState>
    </div>
  );
}
