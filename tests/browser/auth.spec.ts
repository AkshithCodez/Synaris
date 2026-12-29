import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function accessible(page: import("@playwright/test").Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(violations).toEqual([]);
}

test("email/password login, visibility toggle, invalid credentials and security settings", async ({
  page,
}) => {
  await page.goto("/login");
  await expect(
    page.getByRole("link", { name: /Continue with Google/i }),
  ).toBeVisible();
  await accessible(page);

  // Password visibility toggle
  const passwordInput = page.getByLabel("Password", { exact: true });
  await expect(passwordInput).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(passwordInput).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Hide password" }).click();
  await expect(passwordInput).toHaveAttribute("type", "password");

  // Invalid password
  await page.getByLabel("Email address").fill("library@example.test");
  await passwordInput.fill("WrongPass123!");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Invalid email or password",
  );

  // Valid password for existing user with completed onboarding
  await passwordInput.fill("SynarisTest123!");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Home" })).toBeVisible();

  // Navigate to security settings
  await page.getByRole("link", { name: "Security" }).click();
  await expect(page).toHaveURL(/\/settings\/security$/);
  await expect(page.getByText("library@example.test")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Sign out all devices" }),
  ).toBeVisible();
  await accessible(page);

  // Global logout
  await page.getByRole("button", { name: "Sign out all devices" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test("closed signup gate, forgot password, verify email and OAuth callback handling", async ({
  page,
  request,
}) => {
  // Closed pilot registration screen
  await page.goto("/signup");
  await expect(
    page.getByRole("heading", { name: /Registration is closed/i }),
  ).toBeVisible();
  await accessible(page);

  // Forgot password screen (non-enumerating response)
  await page.goto("/forgot-password");
  await page.getByLabel("Email address").fill("nobody@example.test");
  await page.getByRole("button", { name: "Send recovery link" }).click();
  await expect(page.getByText(/If an account exists/i)).toBeVisible();
  await accessible(page);

  // Verify email screen with cooldown
  await page.goto("/verify-email?email=pilot%40example.test");
  await page.getByRole("button", { name: "Resend verification email" }).click();
  await expect(
    page.getByText(/new verification link has been sent/i),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Resend available in/i }),
  ).toBeDisabled();
  await accessible(page);

  // Cancelled Google OAuth callback shows friendly error
  await page.goto("/auth/callback?error=access_denied");
  await expect(page).toHaveURL(/\/login\?error=access_denied/);
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    /cancelled/i,
  );

  // Invalid callback without code
  await page.goto("/auth/callback");
  await expect(page).toHaveURL(/\/login\?error=invalid_callback/);

  // Protected route preserves safe ?next= parameter
  const protectedRes = await request.get("/train?planner=1", {
    maxRedirects: 0,
  });
  expect(protectedRes.status()).toBe(307);
  expect(protectedRes.headers().location).toContain(
    "next=%2Ftrain%3Fplanner%3D1",
  );

  // Unauthenticated security settings redirects to login
  const secRes = await request.get("/settings/security", { maxRedirects: 0 });
  expect(secRes.status()).toBe(307);
  expect(secRes.headers().location).toContain("/login");
});

test("Google OAuth start redirects to provider and PKCE callback completes sign-in", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByRole("link", { name: /Continue with Google/i }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Home" })).toBeVisible();
});
