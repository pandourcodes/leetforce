import { expect, it } from "vitest";
import manifest from "../../apps/extension/manifest.json";
import { topics } from "./topics";
it("requests no browsing permissions", () => {
	expect(manifest.manifest_version).toBe(3);
	expect(manifest).not.toHaveProperty("permissions");
	expect(manifest).not.toHaveProperty("host_permissions");
});
it("has three distinct answer choices and an explanation in every quiz item", () => {
	for (const [question, right, b, c, why] of Object.values(topics)) {
		expect(new Set([right, b, c]).size).toBe(3);
		expect(question.length).toBeGreaterThan(10);
		expect(why.length).toBeGreaterThan(20);
	}
});
