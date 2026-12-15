import { test, expect } from "@playwright/test";
test("restore, export and delete personal records", async ({ page }) => {
	await page.goto("/#sync");
	page.on("dialog", (dialog) => dialog.accept());
	const data = {
		rows: [
			{
				id: "test-1",
				title: "Restored example",
				date: "2026-01-01T00:00:00.000Z",
				language: "C++",
				code: "int main(){}",
				platform: "Other",
				difficulty: "",
				tags: [],
				verdict: "Accepted",
			},
		],
	};
	await page
		.locator("input[type=file]")
		.setInputFiles({
			name: "backup.json",
			mimeType: "application/json",
			buffer: Buffer.from(JSON.stringify(data)),
		});
	await expect(page.getByText("Restored example")).toBeVisible();
	await page.locator("nav").getByText("Settings").click();
	const download = page.waitForEvent("download");
	await page.getByText("Export JSON").click();
	expect((await download).suggestedFilename()).toBe("codeamazing.json");
	await page.getByText("Delete personal data").click();
	await page.getByText("Use my workspace →").click();
	await expect(page.getByText(/No submissions here yet/)).toBeVisible();
	await expect(page.getByText("Restored example")).toHaveCount(0);
});
test("API rejects cross-origin requests", async ({ request }) => {
	const response = await request.post("/coach-api", {
		headers: { Origin: "https://example.com" },
		data: { handle: "example", from: 1 },
	});
	expect(response.status()).toBe(403);
});
