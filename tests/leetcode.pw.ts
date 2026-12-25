import { test, expect } from "@playwright/test";
test("LeetCode public comparison before any uploads", async ({ page }) => {
	await page.route("**/coach-api", (route) => {
		const { part, handle } = route.request().postDataJSON();
		const json =
			part === "profile"
				? {
						totalSolved: handle === "Alpha" ? 123 : 234,
						easySolved: 20,
						ranking: 500,
						submissionCalendar: { "1735689600": 15 },
					}
				: part === "contest"
					? { contestRating: 1500 }
					: null;
		return route.fulfill({
			status: json ? 200 : 503,
			json: json ?? { error: "unavailable" },
		});
	});
	await page.goto("/");
	await expect(page.locator("input[type=file]")).toHaveCount(0);
	await page.locator("nav").getByText("Compare").click();
	await page.locator(".tabs").getByText("LeetCode").click();
	await page.getByLabel("First profile").fill("https://leetcode.com/u/Alpha/");
	await page.getByLabel("Second profile").fill("Beta");
	await page.getByText("Compare profiles", { exact: true }).last().click();
	await expect(page.locator(".cards strong").first()).toHaveText("123 / 234");
	await expect(page.getByText(/15 submissions · 1 active days/)).toHaveCount(2);
	await expect(page.locator("main > section").last()).toContainText(
		"Add full history",
	);
	for (const name of ["Alpha", "Beta"]) {
		await page
			.getByLabel("History for " + name)
			.setInputFiles({
				name: "records.csv",
				mimeType: "text/csv",
				buffer: Buffer.from(
					"title,date,verdict,language,difficulty,tags\nTwo Sum,2025-01-04 13:30,Accepted,Python,Easy,Array|Hash Table",
				),
			});
		await expect(
			page.getByText("Loaded 1 entries for " + name, { exact: false }),
		).toBeVisible();
	}
	await expect(page.getByText("Both · 1")).toBeVisible();
	await expect(page.locator(".cards strong").first()).toHaveText("123 / 234");
});
