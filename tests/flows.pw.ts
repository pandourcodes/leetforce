import { test, expect } from "@playwright/test";
test("learning tools and code viewer", async ({ page }) => {
	test.setTimeout(90000);
	const errors: string[] = [];
	page.on("pageerror", (e) => errors.push(e.message));
	await page.goto("/");
	const click = (name: string) =>
		page.getByRole("button", { name, exact: true }).first().click();
	const nav = (name: string) =>
		page.locator("nav").getByText(name, { exact: true }).click();
	await nav("Visualizer");
	await click("Next");
	await expect(page.getByText("2 / 5")).toBeVisible();
	await nav("Quiz Lab");
	await page.getByLabel("Questions").selectOption("1");
	await click("Begin quiz");
	await page.locator("article button.secondary").first().click();
	await click("Finish");
	await expect(page.getByText(/Result ·/)).toBeVisible();
	await nav("Programming DNA");
	await expect(page.getByText("Mistake DNA")).toBeVisible();
	await nav("Knowledge Map");
	await expect(page.locator(".react-flow__node").first()).toBeVisible({
		timeout: 20000,
	});
	await nav("Learning Roadmap");
	await page.getByRole("combobox").selectOption("Set");
	await nav("Interview Lab");
	await click("Self-review checklist");
	await expect(page.getByText(/Trace a small example/)).toBeVisible();
	await nav("AI Tutor");
	await expect(page.getByPlaceholder(/Ask about/)).toBeVisible();
	await nav("Reports");
	await click("Earlier");
	await expect(page.getByText("Export report")).toBeVisible();
	await nav("Analysis");
	await expect(page.locator(".monaco-editor").first()).toBeVisible({
		timeout: 35000,
	});
	await page.getByLabel("Approach Battle").selectOption("0");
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
	const sync = () => page.getByRole("button",{name:"Sync history"}).click();
	await sync();
	await expect(page.getByText(/Offline/)).toBeVisible();
	await sync();
	await expect(page.getByText(/1 records checked/)).toBeVisible();
	await sync();
	await page.getByText("Disconnect", { exact: true }).click();
	await page.locator("nav").getByText("My Solutions").click();
	await expect(page.getByText("Sample CF")).toHaveCount(1);
});

