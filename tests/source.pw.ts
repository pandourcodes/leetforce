import { test, expect } from "@playwright/test";
test("missing secrets disable source import but not public history", async ({
	page,
}) => {
	await page.route("**/cf-ready", (route) =>
		route.fulfill({ json: { ready: false } }),
	);
	await page.goto("/#sync");
	await expect(page.getByText("Create an API key")).toBeVisible();
	await expect(page.getByRole("checkbox")).toBeDisabled();
	await page.getByPlaceholder("Your Codeforces handle").fill("sample");
	await expect(page.getByRole("button",{name:"Sync history"})).toBeEnabled();
});
test("configured source import sends the flag and counts returned code", async ({
	page,
}) => {
	await page.route("**/cf-ready", (route) =>
		route.fulfill({ json: { ready: true } }),
	);
	await page.route("**/coach-api", (route) =>
		route.fulfill({
			json: route.request().postDataJSON().sources
				? [
						{
							id: 5,
							problem: { index: "A", name: "Test", tags: [] },
							creationTimeSeconds: 100,
							programmingLanguage: "C",
							source: "int main(){}",
						},
					]
				: [],
		}),
	);
	await page.goto("/#sync");
	await page.getByPlaceholder("Your Codeforces handle").fill("sample");
	await page.getByRole("checkbox").check();
	await page.getByRole("button",{name:"Sync history"}).click();
	await expect(page.getByText(/1 with source/)).toBeVisible();
});

