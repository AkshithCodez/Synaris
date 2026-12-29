import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function check(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    scan.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([]);
}
test("exercise search, details, media, favorites and private exercise lifecycle", async ({
  page,
}) => {
  test.setTimeout(100000);
  page.setDefaultTimeout(6500);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const link = (name: string) => page.getByRole("link", { name, exact: true });
  const heading = (name: string) =>
    page.getByRole("heading", { name, exact: true });
  await page.goto("/login");
  await button("Use a one-time email code instead").click();
  await page.getByLabel("Email address").fill("library@example.test");
  await button("Send sign-in code").click();
  await page.getByLabel("Verification code").fill("123456");
  await button("Verify and sign in").click();
  await link("Train").click();
  await expect(
    page.getByRole("status").filter({ hasText: /^54 exercises$/ }),
  ).toBeVisible();
  await check(page);
  await page.screenshot({
    path: "test-results/library-desktop.png",
    fullPage: true,
  });
  await link("Next").click();
  await expect(page.getByText("2 / 5")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/train");
  await expect(
    page.getByRole("status").filter({ hasText: /^54 exercises$/ }),
  ).toBeVisible();
  await page.screenshot({ path: "test-results/library-mobile.png" });
  await check(page);
  await button("Filters").click();
  await page
    .getByRole("combobox", { name: "Equipment", exact: true })
    .selectOption("db");
  await page
    .getByRole("combobox", { name: "Muscle", exact: true })
    .selectOption("biceps");
  await page.getByRole("searchbox").fill("db curl");
  await button("Apply").click();
  await expect(page.getByText("1 exercise", { exact: true })).toBeVisible();
  await heading("Dumbbell biceps curl").click();
  await expect(button("Pause")).toBeVisible();
  await button("Pause").click();
  await expect(button("Play")).toBeVisible();
  await button("Play").click();
  await expect(page.getByText(/Animated schematic/)).toBeVisible();
  await check(page);
  await page.screenshot({ path: "test-results/detail-mobile.png" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({
    path: "test-results/detail-desktop.png",
    fullPage: true,
  });
  await expect(
    page
      .getByText(
        /Biceps · Isolation · Beginner|Forearms · Isolation · Beginner/,
      )
      .first(),
  ).toBeVisible();
  await button("Favorite Dumbbell biceps curl").click();
  await expect(button("Favorite Dumbbell biceps curl")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.goto("/train?scope=favorites");
  await expect(heading("Dumbbell biceps curl")).toBeVisible();
  await link("Recent").click();
  await expect(heading("Dumbbell biceps curl")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/train?open=hammer");
  await expect(button("Play")).toBeVisible();
  await page.evaluate(() => caches.delete("synaris-media-v1"));
  await page
    .context()
    .route("**/movement/v1/curl*.svg", (route) => route.abort());
  await page.goto("/train?open=curl");
  await expect(page.getByText(/Demonstration failed to load/)).toBeVisible();
  await page.goto("/train?open=plank");
  await expect(
    page.getByRole("figure").filter({ hasText: /Static illustration/ }),
  ).toBeVisible();
  await page.goto("/train");
  await expect(
    page.getByRole("status").filter({ hasText: /^54 exercises$/ }),
  ).toBeVisible();
  await link("New exercise").click();
  await page.setViewportSize({ width: 360, height: 800 });
  await check(page);
  await page.getByLabel("Exercise name").fill("Private floor press");
  await page.getByLabel("Dumbbell", { exact: true }).check();
  await page
    .getByRole("group", { name: "Primary muscles" })
    .getByLabel("Chest", { exact: true })
    .check();
  await page
    .getByRole("group", { name: /Secondary muscles/ })
    .getByLabel("Triceps")
    .check();
  await page.getByLabel("Repetitions", { exact: true }).check();
  await page.getByLabel("Private notes").fill("Private exercise note");
  await button("Save exercise").click();
  await expect(heading("Private floor press")).toBeVisible();
  await page.getByRole("link", { name: /Edit private/ }).click();
  await page.getByLabel("Exercise name").fill("Edited floor press");
  await button("Save exercise").click();
  await expect(heading("Edited floor press")).toBeVisible();
  await page.getByRole("link", { name: /Edit private/ }).click();
  await button("Archive").click();
  await button("Confirm archive").click();
  await expect(heading("No exercises here yet")).toBeVisible();
});
