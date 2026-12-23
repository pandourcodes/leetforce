import { test, expect } from "@playwright/test";
test("tracker and code viewer", async ({ page }) => {
	test.setTimeout(90000);
	const errors: string[] = [];
	page.on("pageerror", (e) => errors.push(e.message));
	await page.goto("/");
	const click = (name: string) =>
		page.getByRole("button", { name, exact: true }).first().click();
	const nav = (name: string) =>
		page.locator("nav").getByText(name, { exact: true }).click();
	await expect(page.locator("nav")).not.toContainText("Learning");
	await nav("Progress");
	await expect(page.getByText("All-time achievements")).toBeVisible();
	await click("Difficulty");
	await nav("My Solutions");
	await page.getByLabel("Unique solves").check();
	await expect(page.getByText("8 solved problems")).toBeVisible();
	await page.getByText("Two Sum").first().click();
	await expect(page.locator(".monaco-editor").first()).toBeVisible({
		timeout: 35000,
	});
	await page.getByLabel("Compare versions").selectOption("0");
	await expect(page.locator(".monaco-diff-editor").first()).toBeVisible({
		timeout: 10000,
	});
	expect(errors).toEqual([]);
});
test("sync retry, deduplication, disconnect and failures", async ({ page }) => {
	let count = 0;
	await page.route("**/coach-api", (route) =>
		route.fulfill({
			json:
				count++ === 0
					? { error: "Offline" }
					: [
							{
								id: 42,
								problem: { index: "A", name: "Sample CF", tags: [] },
								creationTimeSeconds: 100,
								programmingLanguage: "C",
								verdict: "OK",
							},
						],
			status: count === 1 ? 400 : 200,
		}),
	);
	await page.goto("/#sync");
	await page.getByPlaceholder("Your Codeforces handle").fill("example");
	const sync = () => page.getByRole("button", { name: "Sync history" }).click();
	await sync();
	await expect(page.getByText(/Offline/)).toBeVisible();
	await sync();
	await expect(page.getByText(/1 records checked/)).toBeVisible();
	await sync();
	await page.getByText("Disconnect", { exact: true }).click();
	await page.locator("nav").getByText("My Solutions").click();
	await expect(page.getByText("Sample CF")).toHaveCount(1);
});
