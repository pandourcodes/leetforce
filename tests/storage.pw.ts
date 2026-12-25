import { test, expect } from "@playwright/test";
test("API rejects cross-origin requests", async ({ request }) => {
	const response = await request.post("/coach-api", {
		headers: { Origin: "https://example.com" },
		data: { handle: "example", from: 1 },
	});
	expect(response.status()).toBe(403);
});
