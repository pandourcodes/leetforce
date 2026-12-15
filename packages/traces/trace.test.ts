import { expect, it } from "vitest";
import { trace, modes } from "./index";
it("finishes all templates", () => {
	for (const m of modes)
		expect(trace(m, [1, 2, 3], 2).at(-1)?.line).toBe("return result");
});
it("protects binary search precondition", () =>
	expect(trace("Binary search", [3, 1], 1)).toEqual([]));
it("handles negative maximum sums", () =>
	expect(trace("Dynamic programming", [-3, -2], 0).at(-1)?.state).toBe("-2"));
it("records immutable snapshots", () => {
	const t = trace("Bubble sort", [3, 1], 0);
	expect(t[0].values).toEqual([3, 1]);
	expect(t.at(-1)?.values).toEqual([1, 3]);
});
