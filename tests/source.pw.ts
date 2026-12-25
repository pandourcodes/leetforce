import { test, expect } from "@playwright/test";
test("LeetCode manual log needs no code", async ({ page }) => {
	await page.route("**/coach-api", (route) =>
		route.fulfill({ status: 503, json: { error: "Unavailable" } }),
	);
	await page.goto("/#lc/two-sum/42");
	await expect(page.getByLabel("Problem")).toHaveValue("two sum");
	await page.getByPlaceholder("LeetCode username").fill("test");
	await page.getByLabel("Submitted at").fill("2025-10-04T12:00");
	await page.getByLabel("Verdict").selectOption("Accepted");
	await page.getByText("Save submission").click();
	await expect(page.locator(".cards strong").first()).toHaveText("1");
});
