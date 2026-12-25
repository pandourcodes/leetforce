import { test, expect } from "@playwright/test";
test("plain profile landing and mobile layout", async ({ page }) => {
	await page.goto("/");
	await expect(page.getByText("View profile")).toBeVisible();
	await expect(page.getByText("My Solutions")).toHaveCount(0);
	await page.screenshot({ path: "test-results/home.png" });
	await page.setViewportSize({ width: 375, height: 812 });
	expect(await page.evaluate(() => document.body.scrollWidth)).toBe(375);
});
