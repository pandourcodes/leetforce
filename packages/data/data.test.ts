import { it, expect } from "vitest";
import { submission, backup } from "./index";
import { summarize } from "./stats";
import { handle } from "../../apps/dashboard/profiles";
it("validates imported records", () =>
	expect(backup.safeParse({ rows: [{}] }).success).toBe(false));
it("parses only the selected platform", () => {
	expect(handle("https://codeforces.com/profile/abc", "Codeforces")).toBe(
		"abc",
	);
	expect(handle("https://leetcode.com/u/abc/", "LeetCode")).toBe("abc");
	expect(() => handle("https://elsewhere.example/u/abc", "LeetCode")).toThrow();
});
it("deduplicates before filtering by month and orders ties chronologically", () => {
	const row = (title: string, date: string, verdict = "Accepted") =>
		submission.parse({
			id: date + title,
			title,
			date: date + "T12:00:00.000Z",
			platform: "LeetCode",
			tags: [],
			code: "",
			verdict,
			language: "JS",
			difficulty: "Easy",
		});
	const rows = [
		row("a", "2025-03-10"),
		row("a", "2025-01-04"),
		row("a", "2025-01-03", "Wrong answer"),
		row("b", "2025-01-04"),
		row("c", "2025-01-08"),
		row("d", "2025-01-07"),
	];
	expect(summarize(rows, "2025-03").problems).toHaveLength(0);
	const s = summarize(rows);
	expect(s.metrics["First-try solves"]).toBe(3);
	expect(s.days).toEqual([
		["2025-01-04", 2],
		["2025-01-07", 1],
		["2025-01-08", 1],
	]);
});
