import { z } from "zod";
import Dexie from "dexie";
import { personal, type Row } from "../../packages/data";
import { readSnapshot } from "../../packages/data/stats";
import { adapt, request } from "../../packages/data/platform";
export const platforms = ["Codeforces", "LeetCode"] as const;
export type Platform = (typeof platforms)[number];
export type Profile = {
	name: string;
	platform: Platform;
	rows: Row[];
	rating?: number;
	max?: number;
	rank?: string;
	contests?: number;
	bestPlace?: number;
	warning?: string;
};
const db = new Dexie("CodeAmazing-profiles");
db.version(1).stores({ profiles: "id" });
export const profiles = db.table<Profile & { id: string }, string>("profiles");
export function handle(s: string, platform: Platform) {
	const value = s.trim();
	const url =
		platform === "Codeforces"
			? /^(?:https?:\/\/)?(?:www\.)?codeforces\.com\/profile\/([\w.-]+)\/?(?:[?#].*)?$/i
			: /^(?:https?:\/\/)?(?:www\.)?leetcode\.com\/u\/([\w.-]+)\/?(?:[?#].*)?$/i;
	const name = value.match(url)?.[1] ?? value;
	if (!/^[\w.-]{1,40}$/.test(name))
		throw Error("Enter a valid " + platform + " username or profile URL.");
	return name;
}
export async function localProfile(name: string, file?: File, legacy = false) {
	const id = name.toLowerCase();
	if (!file && !legacy) {
		const saved = await profiles.get(id);
		if (!saved)
			throw Error(
				"No local history for " +
					name +
					". Add a stats file or use your previously saved entries.",
			);
		return saved;
	}
	if (file && legacy)
		throw Error("Choose either your previous entries or a file.");
	const data = file
		? JSON.parse(await file.text())
		: { rows: await personal.rows.toArray() };
	const rows = readSnapshot(data).filter((v) => v.platform === "LeetCode");
	if (!rows.length) throw Error("No LeetCode submissions found.");
	const profile = { name, id, platform: "LeetCode" as const, rows };
	if (
		(await profiles.get(id)) &&
		!confirm("Replace the local LeetCode history for " + name + "?")
	)
		throw Error("Import canceled.");
	await profiles.put(profile);
	return profile;
}
export async function history(
	name: string,
	signal: AbortSignal,
	progress: (s: string) => void,
	previous?: Row[],
) {
	const seen = new Map((previous || []).map((r) => [r.id, r]));
	for (let from = 1; ; from += 500) {
		signal.throwIfAborted();
		progress("Loading " + name + " · " + seen.size + " submissions");
		const page: unknown[] = await request({ handle: name, from }, signal);
		let known = false;
		for (const raw of page) {
			const r = adapt(raw);
			if (previous && seen.has(r.id)) known = true;
			seen.set(r.id, r);
		}
		if (page.length < 500 || known) break;
	}
	return [...seen.values()];
}
export async function load(
	platform: Platform,
	raw: string,
	signal: AbortSignal,
	progress: (s: string) => void,
): Promise<Profile> {
	const name = handle(raw, platform);
	if (platform === "LeetCode")
		return (
			(await profiles.get(name.toLowerCase())) ?? { name, platform, rows: [] }
		);
	const rows = await history(name, signal, progress);
	const p: Profile = { name, platform, rows };
	progress("Checking rating and contests for " + name + "…");
	try {
		const info = z
			.array(
				z.object({
					rating: z.number().optional(),
					maxRating: z.number().optional(),
					rank: z.string().optional(),
				}),
			)
			.parse(await request({ method: "user.info", handle: name }, signal))[0];
		if (info) {
			p.rating = info.rating;
			p.max = info.maxRating;
			p.rank = info.rank;
		}
		const results = z
			.array(z.object({ rank: z.number() }))
			.parse(await request({ method: "user.rating", handle: name }, signal));
		p.contests = results.length;
		if (results.length)
			p.bestPlace = results.reduce((n, r) => Math.min(n, r.rank), Infinity);
	} catch {
		signal.throwIfAborted();
		p.warning = "Some rating or contest details are unavailable.";
	}
	return p;
}
