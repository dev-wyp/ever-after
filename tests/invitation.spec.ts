import { expect, test } from "@playwright/test";

test("guests can switch language before opening the invitation", async ({
  page,
}) => {
  await page.goto("/");
  const cover = page.getByRole("dialog", { name: "Wedding invitation" });
  await expect(cover).toBeVisible();
  await cover.getByRole("button", { name: "MY" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "my");
  const myanmarCover = page.getByRole("dialog", { name: "မင်္ဂလာဖိတ်စာ" });
  await expect(myanmarCover.getByText("မေ နှင့် အိုလီဗာ")).toBeVisible();

  await myanmarCover
    .getByRole("button", { name: "ဖိတ်စာကို ဖွင့်ကြည့်ရန်" })
    .click();
  await expect(myanmarCover).toBeHidden({ timeout: 3000 });
  await expect(page.locator("main h1")).toContainText("အမြဲတမ်းအတွက်");
});

test("invitation and public preview fit a mobile viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Skip introduction" }).click();

  const documentWidth = await page.evaluate(
    () => document.documentElement.scrollWidth,
  );
  expect(documentWidth).toBe(390);
  await expect(page.locator("main h1")).toBeVisible();
});

test("data-backed wedding routes explain that Supabase is required", async ({
  page,
}) => {
  await page.goto(`/invite/${"a".repeat(32)}`);
  await expect(
    page.getByRole("heading", { name: "Connect your Supabase project" }),
  ).toBeVisible();

  await page.goto("/w/sample-wedding/rsvp");
  await expect(
    page.getByRole("heading", { name: "Connect your Supabase project" }),
  ).toBeVisible();

  await page.goto("/dashboard");
  await expect(
    page.getByRole("heading", { name: "Connect your Supabase project" }),
  ).toBeVisible();

  await page.goto(
    "/dashboard/weddings/11111111-1111-4111-8111-111111111111/design",
  );
  await expect(
    page.getByRole("heading", { name: "Connect your Supabase project" }),
  ).toBeVisible();

  await page.goto("/dashboard/support");
  await expect(
    page.getByRole("heading", { name: "Connect your Supabase project" }),
  ).toBeVisible();

  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: "Connect your Supabase project" }),
  ).toBeVisible();

  await page.goto("/admin/support");
  await expect(
    page.getByRole("heading", { name: "Connect your Supabase project" }),
  ).toBeVisible();
});
