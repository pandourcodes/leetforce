import { z } from "zod";
import { submission, type Row } from "./index";
const cf = z.object({
	id: z.number(),
	contestId: z.number().optional(),
	problem: z.object({
		index: z.string(),
		name: z.string(),
		tags: z.array(z.string()),
		rating: z.number().optional(),
	}),
	creationTimeSeconds: z.number(),
	programmingLanguage: z.string(),
	verdict: z.string().optional(),
	timeConsumedMillis: z.number().optional(),
	memoryConsumedBytes: z.number().optional(),
	source: z.string().optional(),
	sourceCode: z.string().optional(),
});
export function adapt(input: unknown) {
	const v = cf.parse(input);
	return submission.parse({
		id: "cf-" + v.id,
		title: v.problem.name,
		platform: "Codeforces",
		language: v.programmingLanguage,
		date: new Date(v.creationTimeSeconds * 1000).toISOString(),
		code: v.source ?? v.sourceCode ?? "",
		difficulty: String(v.problem.rating ?? ""),
		tags: v.problem.tags,
		verdict: v.verdict === "OK" ? "Accepted" : v.verdict || "Unavailable",
		runtime: v.timeConsumedMillis,
		memory: v.memoryConsumedBytes,
		contest: v.contestId,
		problem: v.contestId ? v.contestId + v.problem.index : undefined,
		url: v.contestId
			? "https://codeforces.com/contest/" +
				v.contestId +
				"/problem/" +
				encodeURIComponent(v.problem.index)
			: undefined,
	});
}
export function merge(old: Row | undefined, row: Row) {
	return old
		? {
				...row,
				notes: old.notes,
				favorite: old.favorite,
				code: row.code || old.code,
				review: row.code && row.code !== old.code ? undefined : old.review,
			}
		: row;
}
export async function request(input: object, signal?: AbortSignal) {
	const res = await fetch("/coach-api", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(input),
		signal,
	});
	const data = await res.json();
	if (!res.ok) throw Error(data.error || "Local server unavailable");
	return data;
}
