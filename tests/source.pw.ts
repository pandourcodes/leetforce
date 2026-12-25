import { test, expect } from "@playwright/test";
test("profile shows distinct recent accepts and no history form", async ({
	page,
}) => {
	const row = {
		title: "Example",
		titleSlug: "example",
		lang: "Python",
		timestamp: 1735689600,
		statusDisplay: "Accepted",
	};
	await page.route("**/coach-api", (route) =>
		route.fulfill({
			json: {
				totalSolved: 1,
				recentSubmissions: [
					row,
					{ ...row, timestamp: 1735689601 },
					{
						...row,
						title: "Failed",
						titleSlug: "failed",
						statusDisplay: "Wrong Answer",
					},
				],
			},
		}),
	);
	await page.goto("/#import");
	await page.getByPlaceholder("LeetCode username").fill("Alpha");
	await page.getByText("View LeetCode profile").click();
	await expect(page.getByText("Example ↗")).toHaveCount(1);
	await expect(page.getByText("Failed ↗")).toHaveCount(0);
	await expect(page.locator("input[type=file]")).toHaveCount(0);
	await expect(page.locator("main")).not.toContainText(
		/upload|CSV|full history/i,
	);
});
