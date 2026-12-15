import { expect, it } from "vitest";
import { adapt, merge } from "./platform";
it("preserves notes and code across metadata syncs", () => {
	const x = adapt({
		id: 12,
		problem: { index: "A", name: "x", tags: [] },
		creationTimeSeconds: 100,
		programmingLanguage: "C",
		verdict: "OK",
	});
	const y = merge({ ...x, notes: "abc", code: "main()" }, x);
	expect(merge(y, x)).toEqual(y);
	expect(y.notes).toBe("abc");
	expect(y.code).toBe("main()");
	expect(y.verdict).toBe("Accepted");
});
