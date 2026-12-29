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
test("plan builder, reuse, prescription, activation, swaps and history", async ({
  page,
}) => {
  test.setTimeout(100000);
  page.setDefaultTimeout(6500);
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

  await link("Weekly plans").click();
  await button("Next week").click();
  await expect(button("Next week")).toBeEnabled();
  await button("New plan").click();
  await page.getByRole("button", { name: /Full Body/ }).click();
  const modal = page.getByRole("dialog").last();
  await expect(page.getByLabel("Plan name")).toHaveValue("Full Body");
  page.once("dialog", (d) => d.dismiss());
  await button("Close").click();
  await expect(modal).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await check(page);
  await page.screenshot({ path: "test-results/plan-editor.png" });
  await page.getByLabel("Plan name").fill("Violet week");
  await page.getByLabel("Workout category").fill("Upper A");
  await button("+ Add exercises").click();
  await page.getByLabel("Search library").fill("db curl");
  await expect(button("Add Dumbbell biceps curl")).toBeVisible();
  await modal.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(
    page.getByText("Animated schematic", { exact: false }),
  ).toBeVisible();
  await button("Use exercise").click();
  await expect(page.getByText("Dumbbell biceps curl added")).toBeVisible();
  await button("Done").click();
  await button("Move up Dumbbell biceps curl").click();
  await expect(
    page.getByRole("heading", { name: "4. Dumbbell biceps curl" }),
  ).toBeVisible();
  await button("Targets").nth(3).click();
  await page.getByLabel("Maximum reps").fill("12");
  await page
    .getByRole("combobox", { name: "Block", exact: true })
    .selectOption("Superset");
  await page.getByLabel("Group label").fill("A");
  await expect(page.getByLabel("Duration (sec)")).toHaveCount(0);
  await page.getByLabel("Exercise notes").fill("Controlled reps");
  page.on("dialog", (d) => d.accept());
  await button("Save as workout").click();
  await expect(page.getByText("Workout saved for reuse.")).toBeVisible();
  await button("Duplicate day").click();
  await button("Tuesday Upper A").click();
  await button("Use saved workout").click();
  await page
    .getByRole("dialog", { name: "Saved workouts" })
    .getByRole("button", { name: /^Upper A/ })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Saved workouts" }),
  ).toHaveCount(0);
  await page.getByLabel("Workout category").fill("Upper B");
  await button("Preview week").click();
  await expect(page.getByText("Controlled reps").first()).toBeVisible();
  await button("Save plan").click();
  await expect(button("Activate")).toBeVisible();
  await button("Activate").click();
  await button("Confirm activation").click();
  await expect(button("Monday Upper A")).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 960 });
  await check(page);
  await page.screenshot({
    path: "test-results/plan-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await check(page);
  await page.screenshot({ path: "test-results/plan-mobile.png" });
  await button("Reschedule this week").click();
  await button("Confirm swap").click();
  await expect(button("Monday Upper B")).toBeVisible();
  await button("Duplicate").first().click();
  await expect(page.getByLabel("Plan name")).toHaveValue("Violet week copy");
  await button("Save plan").click();
  await expect(button("Activate")).toHaveCount(2);

  await button("Archive").first().click();
  await expect(button("Activate")).toHaveCount(1);
  await button("History").click();
  await button("View snapshot").first().click();
  await expect(page.getByText("Controlled reps").first()).toBeVisible();
});
