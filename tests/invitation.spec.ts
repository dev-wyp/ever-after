import { expect, test } from "@playwright/test";

test("the public homepage opens the Silk Ribbon invitation in either language", async ({
  page,
}) => {
  await page.goto("/");
  const cover = page.getByRole("dialog", { name: "Wedding invitation" });
  await expect(cover).toBeVisible();
  await expect(cover.locator(".silk-envelope-flap")).toBeAttached();
  await cover.getByRole("button", { name: "MY" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "my");
  const myanmarCover = page.getByRole("dialog", { name: "မင်္ဂလာဖိတ်စာ" });
  await expect(myanmarCover.locator(".silk-cover-names")).toContainText(
    "Wai Yan Phyo",
  );

  await myanmarCover
    .locator(".silk-open")
    .click();
  await expect(myanmarCover).toHaveClass(/silk-cover--opening/);
  await expect(myanmarCover).toBeHidden({ timeout: 3000 });
  await expect(page.locator("main h1")).toContainText("Wai Yan Phyo");
  await expect(page.locator("#story")).toBeVisible();
});

test("the public Silk Ribbon template fits a mobile viewport", async ({ page }) => {
  await page.goto("/");
  await page.locator(".silk-open").click();
  await expect(page.locator("main h1")).toBeVisible();

  for (const width of [1920, 1440, 1366, 1024, 768, 430, 390, 375, 320]) {
    await page.setViewportSize({
      width,
      height: width < 600 ? 844 : 900,
    });
    const documentWidth = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    expect(documentWidth, `horizontal overflow at ${width}px`).toBe(width);
    await expect(page.locator("main h1")).toBeVisible();
  }
});

test("auto-scroll starts gently, pauses on manual scroll, and resumes on request", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".silk-open").click();
  await expect(
    page.getByRole("dialog", { name: "Wedding invitation" }),
  ).toBeHidden({ timeout: 3000 });

  const pauseButton = page.getByRole("button", { name: "Pause auto-scroll" });
  await expect(pauseButton).toHaveAttribute("aria-pressed", "true", {
    timeout: 5000,
  });
  await page.mouse.wheel(0, 180);

  const resumeButton = page.getByRole("button", { name: "Resume auto-scroll" });
  await expect(resumeButton).toHaveAttribute("aria-pressed", "false");
  await resumeButton.click();
  await expect(pauseButton).toHaveAttribute("aria-pressed", "true");
  await pauseButton.click();
  await expect(resumeButton).toHaveAttribute("aria-pressed", "false");
});

test("the gallery lightbox and gift box respond to keyboard and button input", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".silk-open").click();
  await expect(page.locator("main h1")).toBeVisible();
  await page.getByRole("button", { name: /Open photograph/ }).first().click();

  const lightbox = page.getByRole("dialog", { name: "Open photograph" });
  await expect(lightbox).toBeVisible();
  const firstSource = await lightbox.locator("img").getAttribute("src");
  await page.keyboard.press("ArrowRight");
  await expect(lightbox.locator("img")).not.toHaveAttribute("src", firstSource ?? "");
  await page.keyboard.press("Escape");
  await expect(lightbox).toBeHidden();

  const gift = page.getByRole("button", { name: "Tap to open" });
  await gift.click();
  await expect(page.getByText("Your presence would be the greatest gift we could receive.")).toBeVisible();
  await page.getByRole("button", { name: "Copy gift details" }).click();
  await expect(page.getByRole("button", { name: /Gift details copied|Could not copy/ })).toBeVisible();
});

test("the venue shows the supplied Yangon plus code and map directions", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".silk-open").click();
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page.locator("#venue")).toContainText("R4GX+V88");
  await expect(page.locator("#venue")).toContainText("Yangon, Myanmar");
  await expect(page.locator("#venue a")).toHaveAttribute(
    "href",
    /google\.com\/maps/,
  );
  await expect(page.locator("#venue iframe")).toHaveCount(1);
});

test("attendance opens an RSVP dialog with a name and conditional party size", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".silk-open").click();
  await page.getByRole("button", { name: "Confirm attendance" }).click();

  const dialog = page.getByRole("dialog", { name: "Will you join us?" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel("Your name")).toBeVisible();
  await expect(dialog.getByLabel("Number of people attending")).toBeVisible();
  await dialog.getByLabel("Sorry, I can’t attend").check();
  await expect(
    dialog.getByLabel("Number of people attending"),
  ).toHaveCount(0);
  await dialog.getByLabel("Joyfully accept").check();
  await expect(dialog.getByLabel("Number of people attending")).toBeVisible();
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
