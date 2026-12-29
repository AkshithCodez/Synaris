import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
async function login(p: Page, email = "offline@example.test") {
  await p.goto("/login");
  await p
    .getByRole("button", { name: "Use a one-time email code instead" })
    .click();
  await p
    .getByRole("button", { name: "Use a one-time email code instead" })
    .click();
  await p.getByLabel("Email address").fill(email);
  await p.getByRole("button", { name: "Send sign-in code" }).click();
  await p.getByLabel("Verification code").fill("123456");
  await p.getByRole("button", { name: "Verify and sign in" }).click();
}
test("trusted device, scheduled recovery after closure, queued records and isolated cross-device history", async ({
  page,
  context,
  browser,
}) => {
  test.setTimeout(145000);
  page.setDefaultTimeout(10000);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const link = (name: string) => page.getByRole("link", { name, exact: true });
  const click = (n: string) => button(n).click();
  await login(page);
  await page.getByLabel("Display name", { exact: true }).fill("Offline pilot");
  await page.getByLabel("Username", { exact: true }).fill("offline_pilot");
  await click("Continue");
  await page.getByLabel(/^Age/).fill("30");
  await page.getByLabel(/^Height/).fill("176");
  await page.getByLabel(/^Current weight/).fill("72");
  await click("Continue");
  await click("Strength");
  await click("Intermediate");
  await click("Continue");
  await click("3 days");
  await page.getByLabel(/^Preferred workout duration/).fill("45");
  await click("Bodyweight");
  await click("Dumbbell");
  await click("Continue");
  await page.getByLabel("Dietary preference").selectOption("Vegetarian");
  await click("Finish setup");
  await link("Train").click();
  page.on("dialog", (d) => d.accept());

  await link("Weekly plans").click();
  await button("New plan").click();
  await button("Custom routine").click();
  const day = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ][await page.evaluate(() => new Date().getDay())];
  await page
    .getByRole("dialog")
    .getByRole("button", { name: day + " Rest" })
    .click();
  await button("+ Add exercises").click();
  const search = page.getByLabel("Search library");
  await search.fill("treadmill");
  await button("Add Treadmill walk").click();
  await expect(page.getByText("Treadmill walk added")).toBeVisible();
  await search.fill("assisted dip");
  await button("Add Assisted dip").click();
  await expect(page.getByText("Assisted dip added")).toBeVisible();
  await button("Done").click();
  await page.getByLabel("Workout category").fill("Track day");
  await button("Save as workout").click();
  await expect(page.getByText("Workout saved for reuse.")).toBeVisible();
  await button("Save plan").click();
  await expect(page.getByText("Version saved.")).toBeVisible();
  await button("Activate").first().click();
  await button("Confirm activation").click();
  await expect(page.getByText(/Plan assigned from/)).toBeVisible();
  await page.goto("/train?live=1");
  await expect(button("Start scheduled workout")).toBeVisible();

  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.getByRole("button", { name: /Online ·/ }).click();
  await click("Enable offline access");
  await expect(page.getByText(/Offline access enabled/)).toBeVisible();
  await click("Close");
  await context.setOffline(true);
  await click("From template");
  await page
    .getByRole("button", { name: /Track day · v/ })
    .first()
    .click();
  await expect(page.getByText(/Template · 0 sets/)).toBeVisible();
  await click("Discard workout");
  await click("Start scheduled workout");
  await expect(page.getByText(/Scheduled · 0 sets/)).toBeVisible();
  await click("Discard workout");
  await context.setOffline(false);
  await expect(
    page.getByRole("button", { name: /Online · Confirmed copy/ }),
  ).toBeVisible();
  await click("Start scheduled workout");
  await page.getByLabel("Duration sec").fill("780");
  await page.getByLabel("Distance km").fill("1");
  await click("Complete round");
  await context.setOffline(true);
  await page.getByRole("button", { name: /2. Assisted dip/ }).click();
  await page.getByLabel("Assistance kg").first().fill("24");
  await page.getByLabel("Reps", { exact: true }).first().fill("8");
  await button("Complete set").first().click();
  await expect(page.getByText(/Saved locally · Offline/)).toBeVisible();
  await page.close();
  page = await context.newPage();
  page.setDefaultTimeout(9000);
  page.on("pageerror", (e) => console.log(e.message.slice(0, 160)));
  page.on("dialog", (d) => d.accept());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByText(/Recovered locally/)).toBeVisible();
  await click("Review workout");
  await click("Confirm completion");
  await expect(page.getByText(/Pending sync/)).toBeVisible();
  await click("Start freestyle");
  await click("Add exercise");
  await page.getByLabel("Search library").fill("curl");
  await click("Add Dumbbell biceps curl");
  await click("Done");
  await page.getByLabel("Weight kg").fill("12");
  await page.getByLabel("Reps", { exact: true }).fill("8");
  await click("Complete set");
  await click("Review workout");
  await click("Confirm completion");
  await expect(page.getByText(/2 workouts and 0/)).toBeVisible();
  await click("Progress");
  await click("Measurements");
  await click("Log measurement");
  await page.getByLabel("Body weight (kg)").fill("71.3");
  await click("Save reading");
  await expect(page.getByText(/2 workouts and 1/)).toBeVisible();
  await click("Recovery");
  await page.getByRole("spinbutton", { name: "Sleep hours" }).fill("7.5");
  await page
    .getByRole("combobox", { name: "Energy", exact: true })
    .selectOption("4");
  await page.getByLabel("Check-in notes").fill("Private day");
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    scan.violations.map((v) => [v.id, v.nodes.map((x) => x.target)]),
  ).toEqual([]);
  await page.getByRole("dialog").evaluate((el) => (el.scrollTop = 0));
  await page.screenshot({ path: "test-results/device-recovery.png" });
  await click("Save check-in");
  await expect(page.getByText(/Check sync status/)).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /Offline · 4 pending/ }).click();
  await page.screenshot({ path: "test-results/device-queue.png" });
  await click("Close");
  await page.reload();
  await expect(
    page.getByRole("button", { name: /Offline · 4 pending/ }),
  ).toBeVisible();
  let lost = false,
    replayed = false,
    key = "";
  await page.route("**/api/device", async (route) => {
    const packet = route.request().postDataJSON().packet;
    if (packet && !lost) {
      const response = await route.fetch();
      expect(response.ok()).toBeTruthy();
      key = packet.id;
      lost = true;
      await route.abort("timedout");
      return;
    }
    if (packet && packet.id === key) replayed = true;
    await route.continue();
  });
  await context.setOffline(false);
  await expect(
    page.getByRole("button", { name: /Online · Confirmed copy/ }),
  ).toBeVisible({ timeout: 25000 });
  expect(lost && replayed).toBeTruthy();
  await page.unroute("**/api/device");
  await page.goto("/train?live=1");
  await expect(button("View workout")).toHaveCount(2);
  await button("View workout").first().click();
  await click("Correct workout");
  await button("Undo completion").first().click();
  await page.getByLabel("Weight kg").first().fill("14");
  await click("Complete set");
  await click("Review workout");
  await click("Save correction");
  await expect(page.getByText(/Revision 2/)).toBeVisible();
  await click("Close");
  await expect(
    page.getByRole("button", { name: /Online · Confirmed copy/ }),
  ).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await button("View workout").first().click();
  await click("Repeat workout");
  await expect(page.getByText(/Repeat · 0 sets/)).toBeVisible();
  await click("Discard workout");
  await context.setOffline(false);
  await page.goto("/train?live=1");
  const other = await browser.newPage();
  await login(other);
  await expect(other.getByText("Offline pilot")).toBeVisible();
  await other.goto("/progress");
  await expect(other.getByText(/112 kg/).first()).toBeVisible();
  await expect(other.getByText(/71.3 kg/).first()).toBeVisible();
  await other.getByRole("button", { name: "Records", exact: true }).click();
  await expect(
    other
      .getByRole("listitem")
      .filter({ hasText: "Resistance kg · 14" })
      .first(),
  ).toBeVisible();
  await other.getByRole("button", { name: "Recovery", exact: true }).click();
  await expect(other.getByLabel("Check-in notes")).toHaveValue("Private day");
  await other.close();
  await click("Sign out");
  await expect(page).toHaveURL(/login/);
  await login(page, "library@example.test");
  await expect(page.getByText("Library tester")).toBeVisible();
  await context.setOffline(true);
  await page.goto("/");
  await expect(page.getByRole("heading")).toHaveText("You're offline");
  await expect(page.getByText(/Private day/)).toHaveCount(0);
});

test("v1 migration, interrupted device transaction, quota warning and expired identity", async ({
  page,
  context,
}) => {
  test.setTimeout(75000);
  await page.goto("/login");
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("synaris-live-v1", 1);
        open.onupgradeneeded = () =>
          open.result.createObjectStore("drafts").put({ stamp: 17 }, "legacy");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          open.result.close();
          resolve();
        };
      }),
  );
  await login(page, "library@example.test");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await expect(
    page.getByRole("button", { name: /Online · Confirmed copy/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const open = indexedDB.open("synaris-live-v1");
          open.onsuccess = () => {
            const db = open.result;
            const tx = db.transaction("drafts", "readwrite");
            tx.objectStore("drafts").delete("legacy");
            tx.abort();
            tx.onabort = () => {
              const req = db
                .transaction("drafts")
                .objectStore("drafts")
                .get("legacy");
              req.onsuccess = () => {
                resolve(req.result.stamp);
                db.close();
              };
            };
          };
        }),
    ),
  ).toBe(17);
  await click("Recovery");
  await page.getByLabel("Check-in notes").fill("Offline entry");
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      IDBObjectStore.prototype.put = put;
      throw new DOMException(String(args.length), "QuotaExceededError");
    };
  });
  await click("Save check-in");
  await expect(page.getByText(/Check pending entries/)).toBeVisible();
  await context.clearCookies();
  await click("Save check-in");
  await expect(page.getByText(/Check sync status/)).toBeVisible();
  await click("Close");
  await expect(page.getByText(/Authentication required/)).toBeVisible();
  await page.getByRole("button", { name: /1 pending/ }).click();
  await expect(page.getByText(/Sign in to the original account/)).toBeVisible();
  await click("Close");
  page.once("dialog", (d) => d.dismiss());
  await click("Sign out");
  await expect(page.getByText("Library tester")).toBeVisible();
  await login(page, "library@example.test");
  await expect(
    page.getByRole("button", { name: /Online · Confirmed copy/ }),
  ).toBeVisible();
  await click("Recovery");
  await expect(page.getByLabel("Check-in notes")).toHaveValue("Offline entry");
  await page.getByLabel("Check-in notes").fill("Updated entry");
  await click("Save check-in");
  await expect(page.getByLabel("Check-in notes")).toHaveValue("Updated entry");
  page.once("dialog", (d) => d.accept());
  await click("Delete check-in");
  await expect(page.getByLabel("Check-in notes")).toHaveValue("");
});

test("waiting worker preserves a queue and stale daily edits require review", async ({
  page,
  browser,
  context,
}) => {
  test.setTimeout(80000);
  const byName = (p: Page, name: string) =>
    p.getByRole("button", { name, exact: true });
  const open = async (p: Page) => {
    await login(p, "library@example.test");
    await expect(
      p.getByRole("button", { name: /Online · Confirmed copy/ }),
    ).toBeVisible();
    await byName(p, "Recovery").click();
    await p.getByLabel("Check-in date").fill("2024-07-01");
  };
  await open(page);
  const stale = await browser.newPage();
  await open(stale);
  await page.getByLabel("Check-in notes").fill("Local copy");
  await stale.getByLabel("Check-in notes").fill("Confirmed elsewhere");
  await byName(stale, "Save check-in").click();
  await expect(stale.getByText("Edit check-in")).toBeVisible();
  await stale.close();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.route("**/api/device", (r) => r.abort("timedout"));
  await byName(page, "Save check-in").click();
  await expect(page.getByText(/Check sync status/)).toBeVisible();
  await byName(page, "Close").click();
  await expect(page.getByRole("button", { name: /1 pending/ })).toBeVisible();
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.register(
      "/sw.js?build=upgrade-test",
    );
    if (!registration.waiting)
      await new Promise<void>((resolve, reject) => {
        const worker = registration.installing;
        if (!worker) return reject(Error("Expected a waiting upgrade"));
        worker.addEventListener("statechange", () => {
          if (worker.state === "installed") resolve();
          if (worker.state === "redundant")
            reject(Error("Installation failed"));
        });
      });
  });
  await expect(page.getByRole("button", { name: /1 pending/ })).toBeVisible();
  await page.unroute("**/api/device");
  await context.setOffline(true);
  await context.setOffline(false);
  await page.getByRole("button", { name: /1 pending/ }).click();
  await byName(page, "Sync now").click();
  await expect(
    page.getByText(/The server record or source changed/),
  ).toBeVisible();
  await page.getByText("Review local changes").click();
  await page.getByText("Confirmed version").click();
  await expect(page.getByText(/Local copy/)).toBeVisible();
  await expect(page.getByText(/Confirmed elsewhere/)).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await byName(page, "Keep server version").click();
  await expect(page.getByText("Review local changes")).toHaveCount(0);
  await byName(page, "Close").click();
  await byName(page, "Recovery").click();
  await page.getByLabel("Check-in date").fill("2024-07-01");
  await expect(page.getByLabel("Check-in notes")).toHaveValue(
    "Confirmed elsewhere",
  );
});
