import { mkdir } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";

test("capture the WYP Template cover and full invitation", async ({
  page,
}, testInfo) => {
  const isMobile = testInfo.project.name === "mobile-chromium";
  const variant = isMobile ? "mobile" : "desktop";
  await page.setViewportSize(
    isMobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
  );
  await page.goto("/");
  const outputDirectory = path.resolve("test-results", "wyp-template");
  await mkdir(outputDirectory, { recursive: true });

  await expect(page.getByRole("dialog", { name: "Wedding invitation" })).toBeVisible();
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.screenshot({
    path: path.join(outputDirectory, `cover-${variant}.png`),
    fullPage: false,
    animations: "disabled",
  });

  await page.locator(".silk-open").click();
  await expect(page.locator("main h1")).toBeVisible();
  const autoScrollControl = page.getByRole("button", { name: "Pause auto-scroll" });
  await expect(autoScrollControl).toBeVisible({ timeout: 5000 });
  await autoScrollControl.click();
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.evaluate(() => {
    document
      .querySelectorAll<HTMLElement>(".silk-reveal-pending")
      .forEach((section) => {
        section.classList.remove("silk-reveal-pending");
        section.classList.add("silk-reveal-visible");
      });
  });
  await page.screenshot({
    path: path.join(outputDirectory, `invitation-${variant}.png`),
    fullPage: true,
    animations: "disabled",
  });
});
