import Image from "next/image";
import { brand } from "@/lib/brand";
export function Brand() {
  return (
    <span className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-[.14em] uppercase">
      <Image src="/mark.svg" alt="" width={40} height={40} />
      {brand}
    </span>
  );
}
