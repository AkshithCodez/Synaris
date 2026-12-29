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
test("workout local draft, timers, offline submission, corrections and deletion", async ({
  page,
  context,
}) => {
  test.setTimeout(100000);
  page.setDefaultTimeout(10000);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const link = (name: string) => page.getByRole("link", { name, exact: true });

  await page.goto("/login");
  await button("Use a one-time email code instead").click();
  await page.getByLabel("Email address").fill("library@example.test");
  await button("Send sign-in code").click();
  await page.getByLabel("Verification code").fill("123456");
  await button("Verify and sign in").click();
  await link("Train").click();
  await expect(page.getByText("54 exercises")).toBeVisible();

  await link("Log workout").click();
  await button("Start freestyle").click();
  await button("Add exercise").click();
  await page.getByLabel("Search library").fill("db curl");
  await button("Add Dumbbell biceps curl").click();
  await expect(page.getByText("Dumbbell biceps curl added")).toBeVisible();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Done", exact: true })
    .click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel("Weight kg").fill("12");
  await page.getByLabel("Reps", { exact: true }).fill("8");
  await page.getByLabel("Exercise notes").fill("First set");
  await check(page);
  await page
    .getByLabel("Weight kg")
    .evaluate((el) => el.closest(".panel")?.scrollIntoView());
  await page.screenshot({ path: "test-results/live-set.png" });
  await button("Complete set").click();
  await button("Undo completion").click();
  await page.getByLabel("Reps", { exact: true }).fill("9");
  await button("Complete set").click();
  await button("Pause rest").click();
  await button("+15s").click();
  await button("Resume rest").click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: "test-results/live-mobile.png" });
  await button("Pause workout").click();
  await expect(page.getByText("Saved locally", { exact: true })).toBeVisible();
  const url = page.url();
  await page.close();
  page = await context.newPage();
  page.setDefaultTimeout(10000);
  await page.goto(url);
  await expect(
    page.getByText("Recovered locally", { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("timer")).toHaveText(/Rest 00:0[01]:/);
  await button("Resume workout").click();
  await expect(page.getByLabel("Exercise notes")).toHaveValue("First set");
  await button("Skip rest").click();
  await button("Add set").click();
  await button("Remove set 2").click();
  await button("Copy last set").click();
  await context.setOffline(true);
  await page.getByLabel("Weight kg").fill("14");
  await button("Complete set").click();
  await button("Review workout").click();
  await expect(page.getByText("234 kg·reps")).toBeVisible();
  await button("Confirm completion").click();
  await expect(page.getByText(/Pending sync/)).toBeVisible();
  await context.setOffline(false);
  const summary = () => page.getByRole("dialog", { name: "Workout summary" });
  await expect(summary()).toBeVisible({ timeout: 18000 });
  await expect(summary().getByText(/Resistance kg · 14/)).toBeVisible();
  await check(page);
  await page.screenshot({ path: "test-results/live-summary.png" });
  await button("Correct workout").click();
  await button("Undo completion").last().click();
  await page.getByLabel("Weight kg").fill("15");
  await button("Complete set").click();
  await button("Review workout").click();
  await button("Save correction").click();
  await expect(summary().getByText(/Revision 2/)).toBeVisible();
  await button("Repeat workout").click();
  await expect(page.getByText(/Previous ·/)).toBeVisible();
  await expect(button("Complete set")).toHaveCount(2);
  page.on("dialog", (d) => d.accept());
  await button("Copy previous sets").click();
  await button("Replace").click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Hammer curl/ })
    .click();
  await button("Use exercise").click();
  await expect(
    page.getByRole("heading", { name: "Hammer curl" }),
  ).toBeVisible();
  await expect(page.getByText(/Planned · Dumbbell biceps curl/)).toBeVisible();
  await button("Discard workout").click();
  await expect(button("View workout")).toBeVisible();
  await page.getByLabel("Exercise name").fill("curl");
  await button("Filter history").click();
  await button("View workout").click();
  await button("Delete workout").click();
  await expect(page.getByText("No workouts found.")).toBeVisible();
});
test("scheduled cardio and assisted template starts", async ({ page }) => {
  test.setTimeout(100000);
  page.setDefaultTimeout(10000);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const link = (name: string) => page.getByRole("link", { name, exact: true });

  await page.goto("/login");
  await button("Use a one-time email code instead").click();
  await page.getByLabel("Email address").fill("library@example.test");
  await button("Send sign-in code").click();
  await page.getByLabel("Verification code").fill("123456");
  await button("Verify and sign in").click();
  await link("Train").click();
  await expect(page.getByText("54 exercises")).toBeVisible();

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
  ][new Date().getUTCDay()];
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
  await page.screenshot({ path: "test-results/live-start.png" });
  await button("Start scheduled workout").click();
  await expect(page.getByRole("heading", { name: "Track day" })).toBeVisible();
  await page.getByLabel("Duration sec").fill("900");
  await page.getByLabel("Distance km").fill("1");
  await page.getByLabel("Heart rate bpm").fill("115");
  await button("Complete round").click();
  await expect(page.getByRole("timer")).toHaveText(/Rest 00:0[01]:/);
  await page.getByRole("button", { name: /2. Assisted dip/ }).click();
  await expect(page.getByLabel("Assistance kg").first()).toBeVisible();
  await expect(page.getByLabel("Weight kg")).toHaveCount(0);
  await button("Skip exercise").click();
  await button("Review workout").click();
  await expect(page.getByText("1 km", { exact: true })).toBeVisible();
  await expect(page.getByText("Resistance volume")).toHaveCount(0);
  await expect(
    page.getByText(/Working · Duration sec 900.*Rest sec/),
  ).toHaveCount(0);
  await button("Confirm completion").click();
  await expect(page.getByText(/Server confirmed · partial/)).toBeVisible();
  await button("Close").click();
  await button("From template").click();
  await page
    .getByRole("button", { name: /Track day · v/ })
    .first()
    .click();
  await expect(page.getByText(/Template · 0 sets/)).toBeVisible();
  await button("Skip exercise").click();
  await page.getByRole("button", { name: /2. Assisted dip/ }).click();
  await button("Move up").click();
  await page.getByLabel("Assistance kg").first().fill("23");
  await page.getByLabel("Reps", { exact: true }).first().fill("5");
  await button("Complete set").first().click();
  await expect(page.getByText("Saved locally", { exact: true })).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Assisted dip" }),
  ).toBeVisible();
  await expect(page.getByText(/Assistance kg 23/)).toBeVisible();
  await button("Discard workout").click();
  await expect(button("Start freestyle")).toBeVisible();
});
