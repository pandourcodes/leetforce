import { test, expect } from "@playwright/test";
test("import LeetCode histories locally and compare saved profiles", async ({
	page,
}) => {
	await page.route("**/coach-api", (route) =>
		route.fulfill({ status: 503, json: { error: "Unavailable" } }),
	);
	await page.goto("/");
	for (const title of ["Alpha", "Beta"]) {
		await page.getByPlaceholder("LeetCode username").fill(title);
		await page.getByText("View LeetCode profile").click();
		await page.locator("input[type=file]").setInputFiles({
			name: "stats.json",
			mimeType: "application/json",
			buffer: Buffer.from(
				JSON.stringify({
					history: [
						{
							title,
							platform: "LeetCode",
							date: "2025-01-01T12:00:00.000Z",
							difficulty: "Easy",
							tags: [],
							language: "Python",
							verdict: "Accepted",
						},
					],
				}),
			),
		});

		await expect(page.locator(".cards strong").first()).toHaveText("1");
		await page.reload();
	}
	await page.locator("nav").getByText("Compare").click();
	await page.locator(".tabs").getByText("LeetCode").click();
	await page.getByLabel("First profile").fill("Alpha");
	await page.getByLabel("Second profile").fill("Beta");
	await page.getByText("Compare profiles", { exact: true }).last().click();
	await expect(page.getByText("Only Beta · 1")).toBeVisible();
});
test("API rejects cross-origin requests", async ({ request }) => {
	const response = await request.post("/coach-api", {
		headers: { Origin: "https://example.com" },
		data: { handle: "example", from: 1 },
	});
	expect(response.status()).toBe(403);
});
