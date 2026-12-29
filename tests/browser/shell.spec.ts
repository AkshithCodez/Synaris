import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const noOverflow = async (page: Page) =>
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
async function accessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(violations).toEqual([]);
}
test("all five routes require authentication", async ({ request }) => {
  for (const path of [
    "/",
    "/train",
    "/progress",
    "/play",
    "/nutrition",
    "/onboarding",
    "/profile",
  ]) {
    const res = await request.get(path, { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    expect(new URL(res.headers().location!, res.url()).pathname).toBe("/login");
    expect(res.headers()["cache-control"]).toContain("no-store");
  }
});
test("an invalid session is redirected without private content", async ({
  request,
}) => {
  const res = await request.get("/play", {
    headers: { cookie: "sb-127-auth-token=invalid" },
    maxRedirects: 0,
  });
  expect(res.status()).toBe(307);
  expect(await res.text()).not.toContain("Test member");
});
test("missing configuration fails closed", async ({ page }) => {
  await page.goto("http://127.0.0.1:3242/play");
  await page.getByLabel("Email address").fill("pilot@example.test");
  await page.getByLabel("Password", { exact: true }).fill("SynarisTest123!");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Supabase connection",
  );
});
test("private access with test provider, navigation, accessibility and logout", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/login");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "test-results/login-desktop.png" });
  await accessible(page);
  await page.setViewportSize({ width: 768, height: 1024 });
  await noOverflow(page);
  await page.screenshot({ path: "test-results/login-tablet.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "test-results/login-mobile.png" });
  await noOverflow(page);
  await page
    .getByRole("button", { name: "Use a one-time email code instead" })
    .click();
  await page.getByLabel("Email address").fill("pilot@example.test");
  await page.getByRole("button", { name: "Send sign-in code" }).click();
  await page.getByLabel("Verification code").fill("000000");
  await page.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "not accepted",
  );
  await page.getByLabel("Verification code").fill("123456");
  await page.getByRole("button", { name: "Verify and sign in" }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.goto("/play");
  await expect(page).toHaveURL(/\/onboarding$/);
  const click = async (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const next = () => click("Continue");
  await next();
  await expect(page.getByText(/Start your username/)).toBeVisible();
  await page.getByLabel("Display name", { exact: true }).fill("Test member");
  await page.getByLabel("Username", { exact: true }).fill("Test_member");
  await page.screenshot({
    path: "test-results/identity-mobile.png",
    fullPage: true,
  });
  await expect(page.getByRole("switch")).not.toBeChecked();
  await next();
  await page.getByLabel(/^Age/).fill("30");
  await page.getByLabel(/^Height/).fill("177.8");
  await page.getByLabel(/^Current weight/).fill("72");
  await click("Imperial");
  await expect(page.getByLabel(/^Height/)).toHaveValue("70");
  await click("Metric");
  await accessible(page);
  await next();
  await click("Fat loss");
  await click("Maintenance");
  await next();
  await expect(page.getByText(/Choose maintenance separately/)).toBeVisible();
  await click("Maintenance");
  await click("Strength");
  await click("Intermediate");
  await page.screenshot({ path: "test-results/goals-mobile.png" });
  await accessible(page);
  await next();
  await click("3 days");
  await page.getByLabel(/^Preferred workout duration/).fill("45");
  await click("Bodyweight");
  await click("Dumbbell");
  await noOverflow(page);
  await page.screenshot({
    path: "test-results/routine-mobile.png",
    fullPage: true,
  });
  await next();
  await page.getByLabel("Dietary preference").selectOption("Vegetarian");
  await accessible(page);
  await page.getByLabel("Food allergies").fill("Example only");
  await page.getByLabel("Injuries or limitations").fill("Private note");
  await click("Finish setup");
  await expect(page.getByRole("heading", { name: "Home" })).toBeVisible();
  await expect(page.getByText("Test member")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(
    (await context.cookies()).some(
      (c) => c.name.startsWith("sb-") && c.httpOnly && c.secure,
    ),
  ).toBe(true);
  await page.screenshot({ path: "test-results/shell-mobile.png" });
  await expect(page.getByText("3 days per week")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Private note");
  await accessible(page);
  await page.setViewportSize({ width: 320, height: 640 });
  for (const name of ["Train", "Progress", "Play", "Nutrition", "Home"]) {
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await expect(
      page
        .getByRole("navigation", { name: "Primary" })
        .locator('[aria-current="page"]'),
    ).toHaveText(name);
    await noOverflow(page);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: "test-results/shell-desktop.png" });
  await page.getByRole("link", { name: "Edit profile" }).click();
  const stale = await context.newPage();
  await stale.goto("/profile");
  await expect(stale.getByLabel("Display name", { exact: true })).toHaveValue(
    "Test member",
  );
  await expect(page.getByLabel("Display name", { exact: true })).toHaveValue(
    "Test member",
  );
  await page.screenshot({ path: "test-results/edit-desktop.png" });
  await accessible(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await noOverflow(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("switch").check();
  await click("Routine");
  await click("5 days");
  await next();
  await expect(page.getByLabel("Injuries or limitations")).toHaveValue(
    "Private note",
  );
  await click("Save changes");
  await expect(page.getByText("Username lookup on")).toBeVisible();
  await page.reload();
  await expect(page.getByText("3 days per week")).toBeVisible();
  await expect(page.getByText(/Changes to 5 days/)).toBeVisible();
  await stale.getByRole("button", { name: "Preferences", exact: true }).click();
  await stale.getByRole("button", { name: "Save changes" }).click();
  await expect(stale.getByText(/changed in another window/)).toBeVisible();
  await stale.close();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/train");
  await expect(page).toHaveURL(/\/login\?next=%2Ftrain$/);
});
test("manifest, install icons and offline privacy", async ({
  page,
  context,
  request,
}) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.display).toBe("standalone");
  for (const icon of manifest.icons)
    expect((await request.get(icon.src)).ok()).toBe(true);
  await page.goto("/login");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  const paths = await page.evaluate(async () =>
    (
      await (
        await caches.open(
          (await caches.keys()).find((x) =>
            x.startsWith("synaris-public-v2-"),
          )!,
        )
      ).keys()
    ).map((r) => new URL(r.url).pathname),
  );
  expect(paths).toContain("/device");
  expect(
    paths.every(
      (x) =>
        x.startsWith("/_next/static/") ||
        [
          "/device",
          "/offline.html",
          "/manifest.webmanifest",
          "/mark.svg",
          "/icon-192.png",
        ].includes(x),
    ),
  ).toBe(true);
  await context.setOffline(true);
  await page.goto("/progress");
  await expect(page.getByRole("heading")).toHaveText("You're offline");
});
