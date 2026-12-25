import { test, expect } from "@playwright/test";
import { mock } from "./mock";
test("public handle comparison", async ({ page }) => {
	await mock(page);
	await page.goto("/");
	await page.locator("nav").getByText("Compare").click();
	await page.getByLabel("First profile").fill("Alpha");
	await page.getByLabel("Second profile").fill("Beta");
	await page.getByText("Compare profiles", { exact: true }).last().click();
	await expect(page.getByText("Both · 1")).toBeVisible();
	await page.getByText("Only Beta · 1").click();
	await expect(page.getByText("Beta ↗")).toBeVisible();
});
