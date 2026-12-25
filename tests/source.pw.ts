import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
test("download recent results and import the same spreadsheet", async ({
	page,
}) => {
	await page.route("**/coach-api", (route) =>
		route.fulfill({
			json: {
				totalSolved: 1,
				recentSubmissions: [
					{
						title: "Search, Insert",
						titleSlug: "search-insert",
						lang: "Python",
						timestamp: 1735689600,
						statusDisplay: "Accepted",
					},
				],
			},
		}),
	);
	await page.goto("/#import");
	await expect(page.getByText("Save submission")).toHaveCount(0);
	await page.getByPlaceholder("LeetCode username").fill("Alpha");
	await page.getByText("View LeetCode profile").click();
	await expect(page.getByText(/Only adding one result/)).toHaveCount(0);
	await expect(page.getByText(/LeetCode Practice History/)).toHaveAttribute(
		"href",
		"https://leetcode.com/progress/",
	);
	const event = page.waitForEvent("download");
	await page.getByText(/Download Alpha CSV · 1/).click();
	const download = await event;
	expect(download.suggestedFilename()).toBe("Alpha-history.csv");
	const path = await download.path();
	const csv = await readFile(path, "utf8");
	expect(csv).toContain("year,month,day,hour,minute,second");
	expect(csv).toContain('"Search, Insert"');
	expect(csv).not.toContain("Two Sum");
	await page
		.getByLabel("History for Alpha")
		.setInputFiles({
			name: "Alpha-history.csv",
			mimeType: "text/csv",
			buffer: Buffer.from(csv),
		});
	await expect(page.getByText(/Loaded 1/)).toBeVisible();
});
