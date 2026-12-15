import { test, expect } from "@playwright/test";
test("personal import persists independently", async ({ page }) => {
	await page.goto("/");
	await expect(page.getByText("Two Sum").first()).toBeVisible();
	await page.screenshot({ path: "test-results/dashboard.png" });
	await page.getByText("Import solution").click();
	await page.getByLabel("Problem title").fill("Persistence");
	await page
		.getByPlaceholder("Paste source code")
		.fill("for i in range(5): print(i)");
	await page.getByText("Save solution").click();
	await expect(
		page.getByRole("heading", { name: "Persistence" }),
	).toBeVisible();
	await page.reload();
	await expect(page.getByText("Persistence")).toBeVisible();
	await page.setViewportSize({ width: 375, height: 810 });
	expect(await page.evaluate(() => document.body.scrollWidth)).toBe(375);
});
