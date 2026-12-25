import { test, expect } from "@playwright/test";
import { mock } from "./mock";
test("refreshes the active public profile", async ({ page }) => {
	await page.clock.install();
	await mock(page);
	await page.goto("/");
	await page.getByPlaceholder("Codeforces handle").fill("Alpha");
	await page.getByText("View profile").click();
	await expect(page.getByText(/Auto-refresh on/)).toBeVisible();
	const update = page.waitForRequest("**/coach-api");
	await page.clock.fastForward(62000);
	await update;
	await page.getByText(/Auto-refresh on/).click();
	await expect(page.getByText(/Refresh paused/)).toBeVisible();
});
