import { expect, it } from "vitest";
import manifest from "../../apps/extension/manifest.json";
it("requires only local storage and limits optional access to LeetCode", () => {
	expect(manifest.manifest_version).toBe(3);
	expect(manifest.permissions).toEqual(["storage"]);
	expect(manifest.optional_host_permissions).toEqual([
		"https://leetcode.com/*",
	]);
	expect(manifest).not.toHaveProperty("host_permissions");
});
