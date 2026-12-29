"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
export function Pwa() {
  const path = usePathname();
  useEffect(() => {
    if (
      path === "/login" ||
      path === "/signup" ||
      path === "/forgot-password"
    ) {
      try {
        localStorage.removeItem("synaris-trusted");
        localStorage.removeItem("synaris-current");
      } catch {}
    }
  }, [path]);
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js?build=" + process.env.NEXT_PUBLIC_SHELL_REVISION)
        .catch(() => console.warn("Offline fallback unavailable"));
    }
  }, []);
  return null;
}
