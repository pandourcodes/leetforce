import { z } from "zod";
import { submission, key, day, tally, type Row } from "./index";
export function solved(rows: Row[]) {
	const first = new Map<string, Row>();
	for (const r of rows) {
		if (r.verdict !== "Accepted") continue;
		const prev = first.get(key(r));
		if (!prev || Date.parse(prev.date) > Date.parse(r.date))
			first.set(key(r), r);
	}
	return [...first.values()].sort(
		(a, b) => Date.parse(a.date) - Date.parse(b.date),
	);
}
export const dateOf = (r: Row) => day(new Date(r.date));
export const format = (d: string) =>
	new Date(d + "T12:00:00").toLocaleDateString("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric",
	});
const ranked = (dates: string[], length: number) =>
	tally(dates.map((d) => d.slice(0, length))).sort(
		(a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
	);
export function summarize(rows: Row[], period = "") {
	const problems = solved(rows).filter((r) => dateOf(r).startsWith(period));
	const attempts = rows.filter((r) => dateOf(r).startsWith(period));
	const dates = problems.map(dateOf);
	const days = ranked(dates, 10),
		months = ranked(dates, 7),
		years = ranked(dates, 4);
	const tags = problems.flatMap((r) => [
		...new Set(r.tags.map((t) => t.trim().toLowerCase()).filter(Boolean)),
	]);
	const languages = problems.map((r) => r.language).filter(Boolean);
	const peak = problems.reduce(
		(n, r) =>
			r.platform === "Codeforces" && /^\d+$/.test(r.difficulty)
				? Math.max(n, +r.difficulty)
				: n,
		0,
	);
	const judged = attempts.filter(
		(r) =>
			!["TESTING", "SUBMITTED", "Unavailable", "Unverified", ""].includes(
				r.verdict,
			),
	);
	const accepted = judged.filter((r) => r.verdict === "Accepted").length;
	const first = new Map<string, Row>();
	for (const r of rows) {
		const v = first.get(key(r));
		if (!v || Date.parse(r.date) < Date.parse(v.date)) first.set(key(r), r);
	}
	const instant = problems.filter(
		(r) => first.get(key(r))?.verdict === "Accepted",
	).length;
	const rate = judged.length
		? Math.round((accepted * 1000) / judged.length) / 10 + "%"
		: "—";
	const weekdays = tally(
		dates.map((d) =>
			new Date(d + "T12:00:00").toLocaleDateString("en", { weekday: "long" }),
		),
	);
	const record = (pair?: [string, number]) =>
		pair
			? pair[1] + " · " + (pair[0].length === 10 ? format(pair[0]) : pair[0])
			: "—";
	return {
		problems,
		days,
		months,
		years,
		tags,
		peak,
		rate,
		attempts,
		metrics: {
			"Unique solves": problems.length,
			Submissions: attempts.length,
			"Accepted submissions": accepted,
			"Acceptance rate": rate,
			"First-try solves": instant,
			"Days with new solves": days.length,
			"Best day": record(days[0]),
			"Best month": record(months[0]),
			"Best year": record(years[0]),
			"Top weekday": weekdays[0]?.[0] || "—",
			"Distinct topics": new Set(tags).size,
			Languages: new Set(languages).size,
			"Highest CF problem rating": peak || "—",
			"First solve": dates.length ? format(dates[0]) : "—",
			"Latest solve": dates.length ? format(dates[dates.length - 1]) : "—",
		},
		groups: {
			Topics: tags,
			Difficulty: problems.map((r) => r.difficulty || "Unrated"),
			Languages: languages,
			Weekdays: dates.map((d) =>
				new Date(d + "T12:00:00").toLocaleDateString("en", { weekday: "long" }),
			),
		},
	};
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
	const file = z
		.union([
			z.object({ history: z.array(publicRow) }).transform((v) => v.history),
			z.object({ rows: z.array(publicRow) }).transform((v) => v.rows),
			z.array(publicRow),
		])
		.parse(input);
	return file.map((r, i) =>
		submission.parse({ ...r, id: "row-" + i, code: "" }),
	);
}
