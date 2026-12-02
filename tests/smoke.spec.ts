import { test, expect } from "@playwright/test";

test.describe("smoke", () => {
  test("home page renders with header, hero CTA and footer", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("img", { name: "Alleviate Pain Clinic" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Book Your Consultation" }).first()).toBeVisible();
    await expect(page.getByText("© 2026 Alleviate Pain Clinic. All rights reserved.")).toBeVisible();
  });

  test("condition page shows hero rating, patient stories and symptom section", async ({ page }) => {
    await page.goto("/knee-pain");
    await expect(page.getByRole("heading", { name: /Non-Surgical Knee Pain Treatment/ })).toBeVisible();
    await expect(page.getByText(/Google reviews/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Real Knee Relief. Real Stories." })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Common Knee Pain Symptoms" })).toBeVisible();
  });

  test("mobile sticky bar shows all three lanes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 780 });
    await page.goto("/");
    const bar = page.getByRole("navigation", { name: "Quick contact" });
    await expect(bar).toBeVisible();
    await expect(bar.getByText("Call", { exact: true })).toBeVisible();
    await expect(bar.getByText("WhatsApp", { exact: true })).toBeVisible();
    await expect(bar.getByText("Book", { exact: true })).toBeVisible();
  });

  test("booking: short callback form deep-links the concern and submits", async ({ page }) => {
    await page.goto("/book?condition=knee-pain");

    // Concern is prefilled from the deep-link.
    await expect(page.locator("#bf-concern")).toHaveValue("Knee Pain");

    await page.fill("#bf-name", "Test Patient");
    await page.fill("#bf-mobile", "+91 90000 00000");
    // The date is required. Next week's Monday is always in the future.
    const monday = new Date();
    monday.setDate(monday.getDate() + ((8 - monday.getDay()) % 7 || 7));
    await page.fill("#bf-date", monday.toLocaleDateString("en-CA"));
    await page.getByRole("button", { name: "Request a Callback" }).click();

    await expect(page.getByRole("heading", { name: /we've got your request/ })).toBeVisible();
  });

  test("booking: a wrong mobile number gets its own reason under the field", async ({ page }) => {
    await page.goto("/book?condition=knee-pain");
    await page.fill("#bf-name", "Test Patient 2");
    const send = page.getByRole("button", { name: "Request a Callback" });
    await page.fill("#bf-mobile", "3366998521");
    await send.click();
    await expect(page.getByText("An Indian mobile number starts with 6, 7, 8 or 9.")).toBeVisible();
    await page.fill("#bf-mobile", "98765");
    await send.click();
    await expect(page.getByText("Enter a 10-digit mobile number. This one has 5 digits.")).toBeVisible();
  });
});
