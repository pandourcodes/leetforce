import { test, expect } from "@playwright/test";
import { mock } from "./mock";
test("first accepted month and record drilldown", async ({ page }) => {
	await mock(page);
	await page.goto("/");
	await page
		.getByPlaceholder("Codeforces handle")
		.fill("https://codeforces.com/profile/Alpha");
	await page.getByText("View profile").click();
	await expect(page.getByText("1234")).toBeVisible();
	await page.screenshot({ path: "test-results/profile.png", fullPage: true });
	await page.getByLabel("Year", { exact: true }).selectOption("2025");
	await page.getByLabel("Month", { exact: true }).selectOption("03");
	await expect(page.locator(".cards strong").first()).toHaveText("0");
	await page.getByLabel("Month", { exact: true }).selectOption("01");
	await page.locator(".heat button:enabled").first().click();
	await expect(page.getByText("Shared ↗")).toHaveCount(2);
	await page.locator(".heat button:enabled").first().click();
	await page.locator(".record").first().click();
	await expect(page.getByText("Shared ↗")).toHaveCount(2);
	await page.setViewportSize({ width: 375, height: 812 });
	expect(await page.evaluate(() => document.body.scrollWidth)).toBe(375);
});
