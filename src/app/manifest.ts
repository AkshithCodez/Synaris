import type { MetadataRoute } from "next";
import { brand } from "@/lib/brand";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brand,
    short_name: brand,
    id: "/",
    start_url: "/",
    display: "standalone",
    background_color: "#0d0d13",
    theme_color: "#0d0d13",
    icons: [192, 512].map((size) => ({
      src: "/icon-" + size + ".png",
      sizes: size + "x" + size,
      type: "image/png",
    })),
  };
}
