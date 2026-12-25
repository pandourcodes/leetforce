import { test, expect } from "@playwright/test";
test("LeetCode public comparison uses public data only", async ({ page }) => {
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
	await expect(page.getByText(/15 submissions · 1 active day/)).toHaveCount(2);
	await expect(page.locator("input[type=file]")).toHaveCount(0);
	await expect(page.locator("main")).not.toContainText(
		/Add full history|Top 10 days by submissions|CSV|upload/i,
	);
});
