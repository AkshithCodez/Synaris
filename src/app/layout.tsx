import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import { brand } from "@/lib/brand";
import { Pwa } from "@/components/pwa";
export const metadata: Metadata = {
  title: brand,
  description: "A private fitness RPG for you and your friends.",
  icons: { icon: "/mark.svg", apple: "/icon-192.png" },
};
export const viewport: Viewport = {
  themeColor: "#0d0d13",
  viewportFit: "cover",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <Pwa />
      </body>
    </html>
  );
}
