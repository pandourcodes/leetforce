import { z } from "zod";
import { submission, key, day, type Row } from "./index";
export function solved(rows: Row[]) {
	const unique = new Map<string, Row>();
	for (const r of rows) {
		if (r.verdict !== "Accepted") continue;
		const prev = unique.get(key(r));
		if (!prev || prev.date < r.date) unique.set(key(r), r);
	}
	return [...unique.values()].sort((a, b) => b.date.localeCompare(a.date));
}
export function summarize(rows: Row[]) {
	const problems = solved(rows);
	const tags = problems.flatMap((r) => [
		...new Set(r.tags.map((t) => t.trim().toLowerCase()).filter(Boolean)),
	]);
	const days = new Set(rows.map((r) => day(new Date(r.date))));
	const rated = problems.filter(
		(r) => r.platform === "Codeforces" && /^\d+$/.test(r.difficulty),
	);
	const peak = rated.reduce((n, r) => Math.max(n, +r.difficulty), 0);
	const languages = problems.map((r) => r.language).filter(Boolean);
	const accepted = rows.filter((r) => r.verdict === "Accepted").length;
	return {
		problems,
		tags,
		days: days.size,
		peak,
		languages,
		accepted,
		metrics: {
			"Problems solved": problems.length,
			Submissions: rows.length,
			"Accepted submissions": accepted,
			"Active days": days.size,
			"Distinct topics": new Set(tags).size,
			"Languages used": new Set(languages).size,
			"Highest CF problem rating": peak || null,
		},
		groups: {
			Topics: tags,
			Difficulty: problems.map((r) => r.difficulty || "Unrated"),
			Languages: languages,
			Platforms: problems.map((r) => r.platform),
		},
	};
}
export function milestones(rows: Row[]) {
	const s = summarize(rows);
	return [
		["First solve", s.problems.length, 1, "problems"],
		["Double digits", s.problems.length, 10, "problems"],
		["Half century", s.problems.length, 50, "problems"],
		["Century", s.problems.length, 100, "problems"],
		["Topic explorer", new Set(s.tags).size, 5, "topics"],
		["Multilingual", new Set(s.languages).size, 3, "languages"],
		["Across platforms", new Set(s.groups.Platforms).size, 2, "platforms"],
		["30 active days", s.days, 30, "active days"],
		["Rated challenge", s.peak, 1200, "CF problem rating"],
	].map(([title, value, goal, unit]) => ({
		title: String(title),
		value: Number(value),
		goal: Number(goal),
		unit: String(unit),
	}));
}
const publicRow = submission.pick({
	title: true,
	problem: true,
	platform: true,
	language: true,
	difficulty: true,
	date: true,
	tags: true,
	verdict: true,
});
export const snapshot = (rows: Row[]) =>
	JSON.stringify({ version: 1, history: rows.map((r) => publicRow.parse(r)) });
export function readSnapshot(input: unknown) {
	return z
		.object({ version: z.literal(1), history: z.array(publicRow).max(100000) })
		.parse(input)
		.history.map((r, i) =>
			submission.parse({ ...r, id: "peer-" + i, code: "" }),
		);
}
