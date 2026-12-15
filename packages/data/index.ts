import Dexie, { type Table } from "dexie";
import { z } from "zod";
export const submission = z.object({
	id: z.string().min(1),
	title: z.string().trim().min(1),
	platform: z.string(),
	language: z.string(),
	difficulty: z.string(),
	date: z.iso.datetime(),
	code: z.string().max(200000),
	tags: z.array(z.string()),
	verdict: z.string(),
	notes: z.string().default(""),
	favorite: z.boolean().default(false),
	url: z
		.url({ protocol: /^https$/ })
		.refine((value) =>
			["codeforces.com", "leetcode.com", "www.leetcode.com"].includes(
				new URL(value).hostname,
			),
		)
		.optional(),
	runtime: z.number().optional(),
	memory: z.number().optional(),
	contest: z.number().optional(),
	problem: z.string().optional(),
	review: z.string().optional(),
});
export type Row = z.infer<typeof submission>;
const attempt = z.object({
	id: z.string(),
	source: z.string(),
	date: z.iso.datetime(),
	topic: z.string(),
	correct: z.boolean(),
});
export type Attempt = z.infer<typeof attempt>;
export const backup = z.object({
	rows: z.array(submission),
	attempts: z.array(attempt).default([]),
});
class Library extends Dexie {
	rows!: Table<Row, string>;
	attempts!: Table<Attempt, string>;
	constructor(name: string) {
		super(name);
		this.version(1).stores({ rows: "id,date", attempts: "id,date" });
	}
	async restore(input: unknown) {
		const b = backup.parse(input);
		await this.transaction("rw", this.rows, this.attempts, async () => {
			await this.rows.bulkPut(b.rows);
			await this.attempts.bulkPut(b.attempts);
		});
	}
}
export const personal = new Library("CodeAmazing");
export const sample = new Library("CodeAmazing-demo");
export const key = (r: Row) =>
	r.platform + ":" + (r.problem || r.title.toLowerCase());
export function classify(code: string) {
	const c = code.replace(/\/\/.*|# .*|\/\*[\s\S]*?\*\//g, "");
	const patterns: Record<string, RegExp> = {
		"Hash map": /\b(?:Map|unordered_map|dict|HashMap)\b|=\s*\{\}/,
		"Binary search":
			/\b(?:bisect_left|lower_bound|binary_search)\b|\bmid\b[\s\S]*(?:lo|left)\s*=\s*mid/,
		"Two pointers": /left\s*<\s*right[\s\S]*left\+\+[\s\S]*right--/,
		Sorting: /\bsort(ed)?\s*\(/,
		"Dynamic programming": /\bdp\[.*\].*=.*dp\[/,
		Stack: /stack\.push|stack\.append/,
		Set: /\b(?:Set|set|unordered_set)\s*[(<]/,
		Iteration: /\b(for|while)\b/,
		Indexing: /\w\[.+?\]/,
	};
	return Object.keys(patterns).filter((k) => patterns[k].test(c));
}
export const risks = (c: string) => [
	...(/<=\s*\w+\.(length|size\(\))/.test(c)
		? ["Check the inclusive bound before indexing at the collection length."]
		: []),
	...(/\(\w+\s*\+\s*\w+\)\s*\/\s*2/.test(c)
		? [
				"For fixed-width integers, check whether the sum can overflow before division.",
			]
		: []),
	...(/\.sort\(\)/.test(c) && /\b(const|let)\b/.test(c)
		? [
				"JavaScript sorts as text by default. Check whether you need a numeric comparator.",
			]
		: []),
];
export const day = (d: Date) =>
	[
		d.getFullYear(),
		String(d.getMonth() + 1).padStart(2, "0"),
		String(d.getDate()).padStart(2, "0"),
	].join("-");
export const tally = (values: string[]) => {
	const m = new Map<string, number>();
	for (const v of values) m.set(v, (m.get(v) || 0) + 1);
	return [...m].sort((a, b) => b[1] - a[1]);
};
