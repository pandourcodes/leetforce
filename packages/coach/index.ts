import { z } from "zod";
import { request } from "../data/platform";
const text = z.string().trim().min(1).max(30000);
export const result = z.object({
	explanation: text,
	complexity: text,
	tradeoffs: text,
	walkthrough: text,
	improved: text.optional(),
	minimal: text.optional(),
	alternative: text.optional(),
});
export function decode(s?: string) {
	if (!s) return;
	try {
		return result.parse(JSON.parse(s));
	} catch {
		return;
	}
}
const jobs = new Map<string, Promise<z.infer<typeof result>>>();
export async function coach(
	title: string,
	language: string,
	code: string,
	question: string,
) {
	const input = {
		action: "coach",
		title,
		language,
		code,
		question,
		version: 1,
	};
	const hash = Array.from(
		new Uint8Array(
			await crypto.subtle.digest(
				"SHA-256",
				new TextEncoder().encode(JSON.stringify(input)),
			),
		),
	).join(".");
	let job = jobs.get(hash);
	if (!job) {
		job = request(input)
			.then((v) => result.parse(v))
			.finally(() => jobs.delete(hash));
		jobs.set(hash, job);
	}
	return job;
}
export function explain(line: string) {
	const s = line.trim();
	if (/^return\b/.test(s)) return "Finish this call and send the result back.";
	if (/\bfor\b/.test(s))
		return "Repeat the body for each iteration. Identify what changes each time.";
	if (/\bwhile\b/.test(s))
		return "Repeat while the condition holds. Check how the loop makes progress.";
	if (/\bif\b/.test(s))
		return "Choose a branch based on this test. Try the equality case.";
	if (/\bsort(ed)?\(/.test(s))
		return "Order the values. Check whether the original collection changes.";
	if (/^(def |function )/.test(s))
		return "Define a function and name its inputs.";
	if (/[^=!<>]=[^=]/.test(s))
		return "Look at the expression on the right and the value being updated.";
	return "";
}
