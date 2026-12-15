import { test, expect } from "@playwright/test";
test("polls after leaving settings, updates pending verdict and stops on disconnect", async ({
	page,
}) => {
	await page.clock.install();
	let calls = 0;
	await page.route("**/coach-api", (route) =>
		route.fulfill({
			json: [
				{
					id: 45,
					problem: { index: "B", name: "My automatic import", tags: [] },
					creationTimeSeconds: 100,
					programmingLanguage: "Python",
					verdict: ++calls === 1 ? "TESTING" : "OK",
				},
			],
		}),
	);
	await page.goto("/#sync");
	await page.getByPlaceholder("Your Codeforces handle").fill("sample");
	await page.getByText("Enable auto-sync").click();
	await expect(page.getByText(/1 new · checked/)).toBeVisible();
	await page.locator("nav").getByText("Overview").click();
	await page.clock.fastForward(62000);
	await expect.poll(() => calls).toBe(2);
	await expect(page.getByText("My automatic import")).toHaveCount(1);
	await page.getByText("My automatic import").click();
	await expect(page.getByText(/Python · Accepted/)).toBeVisible();
	await page.locator("nav").getByText("Settings").click();
	await page.getByText("Disconnect", { exact: true }).click();
	await page.clock.fastForward(64000);
	expect(calls).toBe(2);
});
test("submission URL prefill requires confirmation", async ({ page }) => {
	await page.goto("/#lc/two-sum/1234");
	await expect(page.getByLabel("Problem title")).toHaveValue("two sum");
	await expect(page.getByLabel("verdict", { exact: true })).toHaveValue(
		"Unverified",
	);
	await expect(page.getByRole("checkbox")).not.toBeChecked();
});
