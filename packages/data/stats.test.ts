import { expect, it } from "vitest";
import { submission } from "./index";
import { summarize, readSnapshot, snapshot, milestones } from "./stats";
const row = submission.parse({
	id: "1",
	date: new Date().toISOString(),
	code: "secret",
	notes: "private",
	title: "Example",
	platform: "Codeforces",
	difficulty: "1400",
	language: "C++",
	tags: ["math", "Math"],
	verdict: "Accepted",
});
it("counts one solve per problem, excludes failures and keeps distinct platforms", () => {
	const s = summarize([
		row,
		{ ...row, id: "2" },
		{
			...row,
			id: "3",
			title: "Other",
			verdict: "Wrong answer",
			difficulty: "2000",
		},
		{ ...row, id: "4", platform: "LeetCode" },
	]);
	expect(s.problems).toHaveLength(2);
	expect(s.tags).toEqual(["math", "math"]);
	expect(s.peak).toBe(1400);
	expect(s.accepted).toBe(3);
	expect(milestones([row, row])[0].value).toBe(1);
});
it("excludes private fields from comparison files", () => {
	const data = snapshot([row]);
	expect(data).not.toMatch(/secret|private|code"|notes"/);
	expect(readSnapshot(JSON.parse(data))[0].code).toBe("");
	expect(() => readSnapshot({ rows: [row] })).toThrow();
});
