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
export const key = (r: Row) =>
	r.platform + ":" + (r.problem || r.title.toLowerCase());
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
