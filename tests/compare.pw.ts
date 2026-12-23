import { test, expect } from "@playwright/test";
test("two handles compare without adding peer history", async ({ page }) => {
	await page.route("**/coach-api", (route) => {
		const { handle, sources } = route.request().postDataJSON();
		expect(sources).toBe(false);
		return route.fulfill({
			json: ["Shared", handle].map((name, i) => ({
				id: i + 1,
				contestId: 1,
				problem: { name, index: name, tags: ["math"], rating: 900 },
				creationTimeSeconds: 100,
				programmingLanguage: "Python",
				verdict: "OK",
			})),
		});
	});
	await page.goto("/#sync");
	await page.locator("nav").getByText("Compare").click();
	await page.getByLabel("Your handle").fill("Alpha");
	await page.getByLabel("Other handle").fill("Bravo");
	await page.getByText("Compare profiles").click();
	await expect(page.getByText("Both · 1")).toBeVisible({ timeout: 10000 });
	await page.getByText("Only Bravo · 1").click();
	await expect(page.getByText("Bravo ↗")).toBeVisible();
	await page.setViewportSize({ width: 375, height: 800 });
	expect(await page.evaluate(() => document.body.scrollWidth)).toBe(375);
	await page.reload();
	await expect(page.getByText(/No submissions here yet/)).toBeVisible();
});
