import { day } from "../../packages/data";
import { useState } from "react";
import {
	CalendarDays,
	Trophy,
	BarChart3,
	CheckCheck,
	Target,
	Tags,
	Download,
} from "lucide-react";
import { key, tally, type Row } from "../../packages/data";
import { dateOf, format, snapshot, summarize } from "../../packages/data/stats";
import type { Profile } from "./profiles";
type Stats = ReturnType<typeof summarize>;
const monthNames = Array.from({ length: 12 }, (_, i) =>
	new Date(2020, i, 1).toLocaleString("en", { month: "short" }),
);
function details(p: Profile, s: Stats) {
	return {
		...(p.platform === "Codeforces"
			? {
					"Current rating": p.rating ?? "—",
					"Peak rating": p.max ?? "—",
					Rank: p.rank ?? "—",
					"Rated contests": p.contests ?? "—",
					"Best contest place": p.bestPlace ?? "—",
				}
			: {}),
		...Object.fromEntries(
			Object.entries(s.metrics).filter(
				([k]) => p.platform === "Codeforces" || !k.includes("CF problem"),
			),
		),
	};
}
function Questions({ rows }: { rows: Row[] }) {
	const [q, search] = useState(""),
		[limit, more] = useState(20);
	const visible = rows.filter((r) =>
		[r.title, ...r.tags, r.language, r.difficulty]
			.join(" ")
			.toLowerCase()
			.includes(q.toLowerCase()),
	);
	return (
		<>
			<input
				placeholder="Filter by problem, topic or language"
				value={q}
				onChange={(e) => search(e.target.value)}
			/>
			{visible.slice(0, limit).map((r) => (
				<div className="question" key={key(r)}>
					<div>
						{r.url ? (
							<a target="_blank" href={r.url} rel="noreferrer">
								{r.title} ↗
							</a>
						) : (
							r.title
						)}
						<small>
							{[r.language, r.difficulty, ...r.tags]
								.filter(Boolean)
								.join(" · ")}
						</small>
					</div>
					<small>{format(dateOf(r))}</small>
				</div>
			))}
			{!visible.length && <p>No matching solves.</p>}
			{visible.length > limit && (
				<button type="button" onClick={() => more(limit + 30)}>
					Show more
				</button>
			)}
		</>
	);
}
function Records({ p, s }: { p: Profile; s: Stats }) {
	const [selected, choose] = useState("");
	const [bucket, pick] = useState<"Days" | "Months" | "Years">("Days");
	const records = { Days: s.days, Months: s.months, Years: s.years }[bucket];
	return (
		<section>
			<div className="line">
				<h2>
					<Trophy />
					{p.name} · Top 10
				</h2>
				<select
					aria-label={"Record period for " + p.name}
					value={bucket}
					onChange={(e) => {
						pick(e.target.value as typeof bucket);
						choose("");
					}}
				>
					{["Days", "Months", "Years"].map((v) => (
						<option key={v}>{v}</option>
					))}
				</select>
			</div>
			{records.slice(0, 10).map(([date, n], i) => (
				<button
					className={"record " + (selected === date ? "on" : "")}
					key={date}
					type="button"
					onClick={() => choose(selected === date ? "" : date)}
				>
					<small>{i + 1}</small>
					<span>{date.length === 10 ? format(date) : date}</span>
					<i style={{ width: (n / records[0][1]) * 100 + "%" }} />
					<b>{n}</b>
				</button>
			))}
			{!records.length && <p>No new solves for this period.</p>}
			{selected && (
				<Questions
					key={selected}
					rows={s.problems.filter((r) => dateOf(r).startsWith(selected))}
				/>
			)}
		</section>
	);
}
function Breakdown({ a, b }: { a: Stats; b?: Stats }) {
	const [mode, set] = useState<keyof Stats["groups"]>("Topics");
	const x = new Map(tally(a.groups[mode])),
		y = new Map(tally(b?.groups[mode] || []));
	const labels = [...new Set([...x.keys(), ...y.keys()])].sort(
		(l, r) =>
			(x.get(r) || 0) + (y.get(r) || 0) - (x.get(l) || 0) - (y.get(l) || 0),
	);
	const max = Math.max(1, ...x.values(), ...y.values());
	return (
		<section>
			<div className="line">
				<h2>
					<Tags />
					Breakdown
				</h2>
				<select
					aria-label="Breakdown"
					value={mode}
					onChange={(e) => set(e.target.value as typeof mode)}
				>
					{Object.keys(a.groups).map((v) => (
						<option key={v}>{v}</option>
					))}
				</select>
			</div>
			<div className="scroll">
				{labels.map((t) => (
					<div className="break" key={t}>
						<span>{t}</span>
						{(b ? [x, y] : [x]).map((m) => (
							<div key={m === x ? "a" : "b"}>
								<i style={{ width: (100 * (m.get(t) || 0)) / max + "%" }} />
								{m.get(t) || 0}
							</div>
						))}
					</div>
				))}
			</div>
			{!labels.length && <p>No data for this category.</p>}
		</section>
	);
}
function Calendar({
	a,
	b,
	year,
	month,
	left,
	right,
}: {
	a: Stats;
	b?: Stats;
	year: string;
	month: string;
	left: string;
	right?: string;
}) {
	const [selected, choose] = useState("");
	const first = month ? +month - 1 : 0;
	const start = new Date(+year, first, 1, 12);
	const end = new Date(+year, month ? first + 1 : 12, 1, 12);
	const dates: string[] = [];
	for (const d = new Date(start); d < end; d.setDate(d.getDate() + 1))
		dates.push(day(d));
	return (
		<section>
			<h2>
				<CalendarDays />
				Daily solves · {year}
			</h2>
			<p>Choose a day to see its first accepted problems.</p>
			{(b ? [a, b] : [a]).map((stats) => {
				const counts = new Map(stats.days);
				return (
					<div className="heatWrap" key={stats === a ? "a" : "b"}>
						{b && <small>{stats === a ? left : right}</small>}
						<div
							className={
								"heat " +
								(month ? "short " : "") +
								(stats === b ? "second" : "")
							}
							style={{
								gridTemplateColumns:
									"repeat(" +
									Math.ceil((dates.length + start.getDay()) / 7) +
									",1fr)",
							}}
						>
							{dates.map((date, i) => {
								const n = counts.get(date) || 0;
								const label = format(date) + " · " + n + " solved";
								return (
									<button
										key={date}
										type="button"
										aria-label={label}
										title={label}
										disabled={!n}
										className={selected === date ? "chosen" : ""}
										style={{
											gridRow: i === 0 ? start.getDay() + 1 : undefined,
											background: n ? "var(--heat)" : "var(--line)",
											opacity: n
												? 1 - (month ? 0.23 : 0.64) * (1 - n / stats.days[0][1])
												: 1,
										}}
										onClick={() => choose(selected === date ? "" : date)}
									>
										{month ? date.slice(-2) : ""}
									</button>
								);
							})}
						</div>
					</div>
				);
			})}
			{selected && (
				<>
					<h2>{format(selected)}</h2>
					{b && <p>{left}</p>}
					<Questions
						key={selected}
						rows={a.problems.filter((r) => dateOf(r) === selected)}
					/>
					{b && (
						<>
							<p>{right}</p>
							<Questions
								key={"b" + selected}
								rows={b.problems.filter((r) => dateOf(r) === selected)}
							/>
						</>
					)}
				</>
			)}
		</section>
	);
}
export function StatsPanel({ p, other }: { p: Profile; other?: Profile }) {
	const [year, setYear] = useState(""),
		[month, setMonth] = useState(""),
		[tab, choose] = useState(0);
	const period = year + (year && month ? "-" + month : "");
	const years = [
		...new Set(
			[...p.rows, ...(other?.rows || [])].map((r) => dateOf(r).slice(0, 4)),
		),
	]
		.sort()
		.reverse();
	const a = summarize(p.rows, period),
		b = other ? summarize(other.rows, period) : undefined;
	const first = new Set(a.problems.map(key)),
		second = new Set(b?.problems.map(key));
	const groups = b
		? [
				a.problems.filter((r) => second.has(key(r))),
				a.problems.filter((r) => !second.has(key(r))),
				b.problems.filter((r) => !first.has(key(r))),
			]
		: [a.problems];
	const stats = details(p, a),
		peer = other && b ? details(other, b) : undefined;
	const chart = year
		? monthNames.map((label, i) => [
				year + "-" + String(i + 1).padStart(2, "0"),
				label,
			])
		: years
				.slice()
				.reverse()
				.map((y) => [y, y]);
	const series = [p, other]
		.filter((v): v is Profile => !!v)
		.map((v) => {
			const all = summarize(v.rows);
			return new Map(year ? all.months : all.years);
		});
	const peak = Math.max(
		1,
		...chart.flatMap(([d]) => series.map((m) => m.get(d) || 0)),
	);
	return (
		<>
			<div className="line filters">
				<div>
					<h1>
						{p.name}
						{other && (
							<>
								{" "}
								<small>vs</small> <em>{other.name}</em>
							</>
						)}
					</h1>
					<small>
						{p.platform} ·{" "}
						{p.platform === "LeetCode" ? "Local history" : "Public profile"} ·{" "}
						{Intl.DateTimeFormat().resolvedOptions().timeZone}
					</small>
				</div>
				<div className="actions">
					<select
						aria-label="Year"
						value={year}
						onChange={(e) => {
							setYear(e.target.value);
							setMonth("");
						}}
					>
						<option value="">All years</option>
						{years.map((y) => (
							<option key={y}>{y}</option>
						))}
					</select>
					<select
						aria-label="Month"
						disabled={!year}
						value={month}
						onChange={(e) => setMonth(e.target.value)}
					>
						<option value="">All months</option>
						{monthNames.map((v, i) => (
							<option value={String(i + 1).padStart(2, "0")} key={v}>
								{v}
							</option>
						))}
					</select>
				</div>
			</div>
			{(p.warning || other?.warning) && <p>{p.warning || other?.warning}</p>}
			{!other && (
				<div className="cards">
					{[CheckCheck, CalendarDays, Target, Trophy].map((Icon, i) => (
						<section key={["solve", "day", "rate", "best"][i]}>
							<small>
								<Icon />
								{["Problems solved", "Solve days", "Acceptance", "Best day"][i]}
							</small>
							<strong>
								{
									[
										a.problems.length,
										a.days.length,
										a.rate,
										a.days[0]?.[1] ?? "—",
									][i]
								}
							</strong>
							<small>
								{
									[
										a.attempts.length + " submissions",
										"With new solves",
										"Of judged attempts",
										a.days[0] ? format(a.days[0][0]) : "No solves",
									][i]
								}
							</small>
						</section>
					))}
				</div>
			)}
			<section>
				<div className="line">
					<h2>
						<BarChart3 />
						{year ? "Monthly" : "Yearly"} solves
					</h2>
					<small className="series-label">
						{p.name}
						{other && <em> · {other.name}</em>}
					</small>
				</div>
				<div className="chart">
					{chart.map(([d, label]) => (
						<button
							type="button"
							className={period === d ? "on" : ""}
							key={d}
							onClick={() => (year ? setMonth(d.slice(5)) : setYear(d))}
						>
							<span>
								{series.map((m) => (
									<i
										key={m === series[0] ? "a" : "b"}
										style={{
											height: Math.max(2, (100 * (m.get(d) || 0)) / peak) + "%",
										}}
									>
										<b>{m.get(d) || 0}</b>
									</i>
								))}
							</span>
							{label}
						</button>
					))}
				</div>
				<small>
					Each problem counts on its first recorded acceptance. Select a bar to
					filter the records below.
				</small>
			</section>
			{year && (
				<Calendar
					key={period}
					left={p.name}
					right={other?.name}
					a={a}
					b={b}
					year={year}
					month={month}
				/>
			)}
			<div className={other ? "pair" : "pair solo"}>
				<Records key={period + p.name} p={p} s={a} />
				{other && b ? (
					<Records key={period + other.name} p={other} s={b} />
				) : (
					<Breakdown a={a} />
				)}
			</div>
			<section>
				<h2>Profile statistics</h2>
				{p.platform === "Codeforces" && (
					<p>
						Ratings and contest results cover the full profile. Solve statistics
						follow the selected dates.
					</p>
				)}
				<div className="metrics">
					<div>
						<b>Metric</b>
						<b>{p.name}</b>
						{other && <b>{other.name}</b>}
					</div>
					{Object.entries(stats).map(([k, v]) => (
						<div key={k}>
							<span>{k}</span>
							<b>{v}</b>
							{peer && <b>{peer[k as keyof typeof peer]}</b>}
						</div>
					))}
				</div>
			</section>
			{b && <Breakdown a={a} b={b} />}
			<section>
				<h2>
					<Trophy />
					Milestone dates
				</h2>
				{[p, other].map((v) => {
					if (!v) return null;
					const all = summarize(v.rows).problems;
					return (
						<div key={v.name}>
							<p>{v.name} · All time</p>
							<div className="actions">
								{[1, 10, 25, 50, 100, 250, 500, 1000, 2000, 5000]
									.filter((n) => n <= all.length)
									.map((n) => (
										<div className="badge" key={n}>
											{n} solved<small>{format(dateOf(all[n - 1]))}</small>
										</div>
									))}
								{!all.length && "No recorded solves"}
							</div>
						</div>
					);
				})}
			</section>
			<section>
				<h2>{other ? "Problem overlap" : "Solved problems"}</h2>
				{other && (
					<div className="actions">
						{["Both", "Only " + p.name, "Only " + other.name].map((v, i) => (
							<button
								type="button"
								className={tab === i ? "primary" : ""}
								key={v}
								onClick={() => choose(i)}
							>
								{v} · {groups[i].length}
							</button>
						))}
					</div>
				)}
				<Questions key={period + tab} rows={groups[tab].slice().reverse()} />
			</section>
			{!other && (
				<button
					type="button"
					onClick={() => {
						const link = document.createElement("a");
						link.download = p.name + "-stats.json";
						link.href = URL.createObjectURL(
							new Blob([snapshot(p.rows)], { type: "application/json" }),
						);
						link.click();
						setTimeout(() => URL.revokeObjectURL(link.href), 5000);
					}}
				>
					<Download />
					Download submission stats
				</button>
			)}
		</>
	);
}
