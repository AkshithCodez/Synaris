"use client";
import { useState, type ReactNode } from "react";
import { jobs, removeCache } from "./queue";
import { restore } from "../workouts/storage";
import { signOut } from "@/app/actions";
export function Logout({
  owner,
  children,
}: {
  owner: string;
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
              "Unsynced work may exist. Cancel to sync or export it first. Sign out and retain drafts for this account?",
            )
          )
            return;
          localStorage.removeItem("synaris-current");
          await removeCache(owner).catch(() => {});
          await signOut();
        } finally {
          wait(false);
        }
      }}
    >
      <fieldset disabled={busy}>{children}</fieldset>
    </form>
  );
}
