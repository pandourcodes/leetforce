import { useEffect, useState } from "react";
import { CalendarDays, Trophy, BarChart3, ExternalLink } from "lucide-react";
import { calendarDays, fetchPart, numbers, type PublicData } from "./leetcode";
import { format } from "../../packages/data/stats";
import { StatsPanel } from "./StatsPanel";
import { HistoryImport } from "./HistoryImport";
import type { Profile } from "./profiles";
type Person = { p: Profile; d: PublicData; loading: boolean };
function usePublic(name: string, retry: number) {
	const [d, set] = useState<PublicData>({}),
		[loading, wait] = useState(true);
	useEffect(() => {
		if (!name) return;
		const ctrl = new AbortController();
		const { signal } = ctrl;
		wait(true);
		set({});
		async function run() {
			const parts = [
				"profile",
				"contest",
				"language",
				"calendar",
				"badges",
				"skill",
			] as const;
			await Promise.allSettled(
				parts.map(async (part) => {
					const result = await fetchPart(name, part, signal);
					if (!signal.aborted) set((old) => ({ ...old, [part]: result }));
				}),
			);
			if (!signal.aborted) wait(false);
		}
		void run();
		return () => ctrl.abort();
	}, [name, retry]);
	return { d, loading };
}
function Activity({ person }: { person: Person }) {
	const { d, p } = person;
	const [year, choose] = useState(""),
		[input, set] = useState<unknown>(),
		[msg, report] = useState("");
	useEffect(() => {
		if (!year) return;
		const ctrl = new AbortController();
		report("Loading year…");
		fetchPart(p.name, "calendar", ctrl.signal, +year)
			.then((value) => {
				if (!ctrl.signal.aborted) {
					set(value?.submissionCalendar);
					report("");
				}
			})
			.catch(() => {
				if (!ctrl.signal.aborted) report("This calendar is unavailable.");
			});
		return () => ctrl.abort();
	}, [p.name, year]);
	const days = calendarDays(
		year
			? input
			: (d.calendar?.submissionCalendar ?? d.profile?.submissionCalendar),
	).filter(([date]) => !year || date.startsWith(year));
	const months = new Map<string, number>();
	for (const [date, n] of days) {
		const m = date.slice(0, 7);
		months.set(m, (months.get(m) || 0) + n);
	}
	const peak = Math.max(1, ...months.values());
	return (
		<section>
			<div className="line">
				<h2>
					<CalendarDays />
					{p.name} · Activity
				</h2>
				<select
					aria-label={"Activity year for " + p.name}
					value={year}
					onChange={(e) => {
						choose(e.target.value);
						set(undefined);
						report("");
					}}
				>
					<option value="">Recent calendar</option>
					{d.calendar?.activeYears
						.slice()
						.sort((a, b) => b - a)
						.map((v) => (
							<option key={v}>{v}</option>
						))}
				</select>
			</div>
			{msg ? (
				<p>{msg}</p>
			) : !days.length ? (
				<p>No public activity for this period.</p>
			) : (
				<>
					<p>
						{days.reduce((n, v) => n + v[1], 0)} submissions · {days.length}{" "}
						active days · UTC
					</p>
					<div className="chart">
						{[...months].map(([date, n]) => (
							<div key={date} className="month">
								<span>
									<i style={{ height: (100 * n) / peak + "%" }}>
										<b>{n}</b>
									</i>
								</span>
								{date}
							</div>
						))}
					</div>
					<h2>Top 10 days by submissions</h2>
					{days
						.sort((a, b) => b[1] - a[1])
						.slice(0, 10)
						.map(([date, n], i) => (
							<div className="record" key={date}>
								<small>{i + 1}</small>
								<span>{format(date)}</span>
								<i style={{ width: (100 * n) / days[0][1] + "%" }} />
								<b>{n}</b>
							</div>
						))}
				</>
			)}
		</section>
	);
}
function Skills({ people }: { people: Person[] }) {
	const [topic, set] = useState(false);
	const series = people.map(
		({ d }) =>
			new Map<string, number>(
				topic
					? d.skill
						? [
								...d.skill.fundamental,
								...d.skill.intermediate,
								...d.skill.advanced,
							].map((s) => [s.tagName, s.problemsSolved])
						: []
					: (d.language?.languageProblemCount || []).map((r) => [
							r.languageName,
							r.problemsSolved,
						]),
			),
	);
	const keys = [...new Set(series.flatMap((m) => [...m.keys()]))].sort((a, b) =>
		series.reduce((n, m) => n + (m.get(b) || 0) - (m.get(a) || 0), 0),
	);
	const max = Math.max(1, ...series.flatMap((m) => [...m.values()]));
	if (!people.some((v) => v.d.skill || v.d.language)) return null;
	return (
		<section>
			<div className="line">
				<h2>
					<BarChart3 />
					Solved by {topic ? "topic" : "language"}
				</h2>
				<button type="button" className="secondary" onClick={() => set(!topic)}>
					Show {topic ? "languages" : "topics"}
				</button>
			</div>
			<p>{people.map((v) => v.p.name).join(" · ")}</p>
			<div className="scroll">
				{keys.map((k) => (
					<div key={k} className="break">
						<span>{k}</span>
						{series.map((m, i) => (
							<div key={people[i].p.name}>
								<i style={{ width: (100 * (m.get(k) || 0)) / max + "%" }} />
								{m.get(k) ?? "—"}
							</div>
						))}
					</div>
				))}
			</div>
			{!keys.length && <p>No public breakdown available.</p>}
		</section>
	);
}
function Recent({ person }: { person: Person }) {
	const { p, d } = person;
	return (
		<section>
			<h2>
				<Trophy />
				{p.name} · Badges
			</h2>
			<div className="actions">
				{d.badges?.badges.map((b) => (
					<div className="badge" key={b.displayName}>
						{b.displayName}
						<small>{b.creationDate}</small>
					</div>
				))}
				{!d.badges?.badges.length && <p>No published badges available.</p>}
			</div>
			<h2>Recent submissions</h2>
			<div className="scroll">
				{d.profile?.recentSubmissions.map((r, i) => (
					<div className="question" key={r.titleSlug + r.timestamp + i}>
						<div>
							<a
								href={
									"https://leetcode.com/problems/" +
									encodeURIComponent(r.titleSlug) +
									"/"
								}
								target="_blank"
								rel="noreferrer"
							>
								{r.title} ↗
							</a>
							<small>
								{r.lang} · {r.statusDisplay}
							</small>
						</div>
						<small>{new Date(+r.timestamp * 1000).toLocaleDateString()}</small>
					</div>
				))}
				{!d.profile?.recentSubmissions.length && (
					<p>No recent public submissions.</p>
				)}
			</div>
		</section>
	);
}
export function LeetCode({
	data,
	update,
	legacy,
}: {
	data: Profile[];
	update: (p: Profile) => void;
	legacy: number;
}) {
	const [retry, refresh] = useState(0);
	const first = usePublic(data[0].name, retry),
		second = usePublic(data[1]?.name || "", retry);
	const people = data.map((p, i) => ({ p, ...(i ? second : first) }));
	const has = people.some((v) => Object.keys(v.d).length > 0);
	const loading = people.some((v) => v.loading);
	const values = people.map((v) => numbers(v.d));
	return (
		<>
			<div className="line">
				<h1>
					{data[0].name}
					{data[1] && (
						<>
							{" "}
							<small>vs</small> <em>{data[1].name}</em>
						</>
					)}
				</h1>
				<div className="actions">
					{data.map((p) => (
						<a
							key={p.name}
							href={
								"https://leetcode.com/u/" + encodeURIComponent(p.name) + "/"
							}
							target="_blank"
							rel="noreferrer"
						>
							{p.name} <ExternalLink />
						</a>
					))}
				</div>
			</div>
			<small>
				LeetCode · Public data via Alfa LeetCode API · Cached for up to 10
				minutes
			</small>
			{loading && <p role="status">Loading public statistics…</p>}
			{people
				.filter((v) => !v.loading && Object.keys(v.d).length < 6)
				.map((v) => (
					<section key={v.p.name} className="line">
						{v.p.name} ·{" "}
						{v.d.profile
							? "Some details are unavailable."
							: "Profile unavailable. Check the username, privacy settings or try again later."}
						<button
							type="button"
							disabled={loading}
							onClick={() => refresh(retry + 1)}
						>
							Retry
						</button>
					</section>
				))}
			{has && (
				<>
					<div className="cards">
						{(["Problems solved", "Easy", "Medium", "Hard"] as const).map(
							(k) => (
								<section key={k}>
									<small>{k}</small>
									<strong>
										{values[0][k] ?? "—"}
										{values[1] && <em> / {values[1][k] ?? "—"}</em>}
									</strong>
								</section>
							),
						)}
					</div>
					<section>
						<h2>Public statistics</h2>
						<div className="metrics">
							<div>
								<b>All time</b>
								{people.map((v) => (
									<b key={v.p.name}>{v.p.name}</b>
								))}
							</div>
							{(Object.keys(values[0]) as (keyof (typeof values)[0])[])
								.slice(4)
								.filter((k) => values.some((v) => v[k] != null))
								.map((k) => (
									<div key={k}>
										<span>{k}</span>
										{values.map((v, i) => (
											<b key={people[i].p.name}>{v[k] ?? "—"}</b>
										))}
									</div>
								))}
						</div>
					</section>
					<Skills people={people} />
					<div className={data.length === 2 ? "pair" : ""}>
						{people.map((v) => (
							<Activity key={v.p.name} person={v} />
						))}
					</div>
					<div className={data.length === 2 ? "pair" : ""}>
						{people.map((v) => (
							<Recent key={v.p.name} person={v} />
						))}
					</div>
				</>
			)}
			{data.every((v) => v.rows.length > 0) ? (
				<>
					<h2>Detailed history · local entries only</h2>
					<p>
						These results use the imported histories. Missing earlier attempts
						can change first-solve dates and accuracy.
					</p>
					<StatsPanel p={data[0]} other={data[1]} />
				</>
			) : (
				data.some((v) => v.rows.length > 0) && (
					<p>Add both histories to compare first solves and shared problems.</p>
				)
			)}
			<HistoryImport
				summaries={people.map((v) => v.d)}
				people={data}
				legacy={legacy}
				update={update}
			/>
		</>
	);
}
