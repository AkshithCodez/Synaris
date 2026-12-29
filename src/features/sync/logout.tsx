"use client";
import { useState, type ReactNode } from "react";
import { jobs, removeCache } from "./queue";
import { restore } from "../workouts/storage";
import { signOut } from "@/app/actions";
export function Logout({
  owner,
  scope = "local",
  children,
}: {
  owner: string;
  scope?: "local" | "global";
  children: ReactNode;
}) {
  const [busy, wait] = useState(false);
  return (
    <form
      action={async () => {
        wait(true);
        try {
          let pending = true;
          try {
            pending =
              !!(await restore(owner)) || (await jobs(owner)).length > 0;
          } catch {}
          if (
            pending &&
            !confirm(
              scope === "global"
                ? "Unsynced work may exist. Cancel to sync or export it first. Sign out from all devices and retain local drafts for this account?"
                : "Unsynced work may exist. Cancel to sync or export it first. Sign out and retain drafts for this account?",
            )
          )
            return;
          localStorage.removeItem("synaris-current");
          await removeCache(owner).catch(() => {});
          await signOut(scope);
        } finally {
          wait(false);
        }
      }}
    >
      <fieldset disabled={busy}>{children}</fieldset>
    </form>
  );
}
