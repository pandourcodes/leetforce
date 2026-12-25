import type { Page } from "@playwright/test";
export async function mock(page: Page) {
	await page.route("**/coach-api", (route) => {
		const { handle, method } = route.request().postDataJSON();
		const json =
			method === "user.info"
				? [{ rating: 1234, maxRating: 1300, rank: "pupil" }]
				: method === "user.rating"
					? [{ rank: 92 }]
					: ["Shared", handle, "Shared"].map((name, i) => ({
							id: i + 1,
							contestId: 2,
							problem: { name, index: name, tags: ["math"], rating: 900 },
							creationTimeSeconds: Date.UTC(2025, i, 3, 12) / 1000,
							programmingLanguage: "Python",
							verdict: "OK",
						}));
		return route.fulfill({ json });
	});
}
