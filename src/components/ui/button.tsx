import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
const buttonVariants = cva(
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors disabled:cursor-wait disabled:opacity-70",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-white hover:bg-[#6d37dc] shadow-[0_6px_32px_#7433ff26]",
        ghost: "text-muted-foreground hover:bg-secondary hover:text-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
);
export function Button({
  className,
  variant,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return (
    <button className={cn(buttonVariants({ variant }), className)} {...props} />
  );
}
