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
test("personal progress, confirmed data, targets and private measurements", async ({
  page,
}) => {
  test.setTimeout(100000);
  page.setDefaultTimeout(9000);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const link = (name: string) => page.getByRole("link", { name, exact: true });

  await page.goto("/login");
  await button("Use a one-time email code instead").click();
  await page.getByLabel("Email address").fill("progress@example.test");
  await button("Send sign-in code").click();
  await page.getByLabel("Verification code").fill("123456");
  await button("Verify and sign in").click();

  await link("Progress").click();
  await expect(
    page.getByRole("heading", { name: "Progress", exact: true }),
  ).toBeVisible();
  await expect(button("Photos")).toHaveCount(0);
  await expect(page.getByText("Completed workouts")).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await check(page);
  await page.screenshot({
    path: "test-results/progress-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await check(page);
  await page.screenshot({ path: "test-results/progress-mobile.png" });
  const tab = (name: string) =>
    page
      .getByRole("navigation", { name: "Progress sections" })
      .getByRole("button", { name, exact: true });
  const combo = (name: string) =>
    page.getByRole("combobox", { name, exact: true });
  await tab("Body").click();
  await button("Log measurement").click();
  await page.getByLabel("Body weight (kg)").fill("71.2");
  await page.getByLabel("Left calf (cm)").fill("35");
  await page.getByLabel("Measurement notes").fill("Private measurement");
  await check(page);
  await button("Save reading").click();
  await expect(page.getByText("Private measurement")).toBeVisible();
  const card = page
    .getByRole("article")
    .filter({ hasText: "Private measurement" });
  await card.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Body weight (kg)").fill("71.5");
  await button("Save reading").click();
  await expect(card.getByText(/71.5 kg/)).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await card.getByRole("button", { name: "Delete" }).click();
  await expect(card).toHaveCount(0);
  await combo("View").selectOption("Rolling");
  await combo("Date range").selectOption("Last 90 days");
  await tab("Strength").click();
  await combo("Performance metric").selectOption("estimate");
  await expect(page.getByText(/Calculated from 2/)).toBeVisible();
  await button("Inspect workout").click();
  await expect(
    page.getByRole("dialog", { name: "Workout detail" }),
  ).toBeVisible();
  await button("Close").click();
  await tab("Exercises").click();
  await combo("Exercise and configuration").selectOption({ index: 1 });
  await tab("Volume").click();
  await combo("Group by").selectOption("Week");
  await tab("Muscles").click();
  await check(page);
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "test-results/progress-muscles.png",
    fullPage: true,
  });
  await tab("Cardio").click();
  await combo("Performance metric").selectOption("pace");
  await expect(page.getByText(/Lowest comparable/)).toBeVisible();
  await tab("Consistency").click();
  await page.setViewportSize({ width: 360, height: 800 });
  await check(page);
  await tab("Records").click();
  await combo("Order").selectOption("Oldest");
  await tab("Weekly").click();
  await button("Earlier week").click();
  await check(page);
  await tab("Goals").click();
  await page.getByLabel("Weight target (kg)").fill("74");
  await button("Save weight target").click();
  await expect(page.getByText("Weight target updated.")).toBeVisible();
  await page.getByLabel("Target (kg)", { exact: true }).fill("18");
  await button("Save exercise target").click();
  await expect(button("Remove target")).toBeVisible();
  await expect(page.getByText(/All-time best/)).toBeVisible();
});
