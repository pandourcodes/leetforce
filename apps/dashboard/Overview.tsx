import { useState } from "react";
import {
	CheckCheck,
	Files,
	ScanLine,
	Target,
	Plus,
	ArrowRight,
	Activity,
	Dna,
	CodeXml,
	ChartNoAxesColumn,
	ChevronRight,
} from "lucide-react";
import {
	classify,
	day,
	key,
	tally,
	type Row,
	type Attempt,
} from "../../packages/data";
import { Peak } from "./Peak";
export type Context = {
	rows: Row[];
	attempts: Attempt[];
	go: (page: string) => void;
	open: (r: Row) => void;
	add: () => void;
};
export function List({ rows, open }: Pick<Context, "rows" | "open">) {
	return (
		<>
			{rows.map((r) => (
				<button
					type="button"
					className="row"
					key={r.id}
					onClick={() => open(r)}
				>
					<span className={"platform " + r.platform}>
						{r.platform === "Codeforces" ? <ChartNoAxesColumn /> : <CodeXml />}
					</span>
					<span className="grow">
						<strong>
							{r.favorite ? "★ " : ""}
							{r.title}
						</strong>
						<small>
							{r.platform} · {r.language}
						</small>
					</span>
					<span className={"badge " + r.difficulty}>
						{r.difficulty || "Unrated"}
					</span>
					<span className="date">
						{new Date(r.date).toLocaleDateString("en-US", {
							month: "short",
							day: "numeric",
						})}
					</span>
					<ChevronRight />
				</button>
			))}
			{!rows.length && (
				<p>No submissions here yet. Import a solution to begin.</p>
			)}
		</>
	);
}
export function Bars({
	values,
	select,
}: {
	values: string[];
	select?: (v: string) => void;
}) {
	const counts = tally(values);
	return (
		<>
			{counts.map(([v, n], i) => (
				<button
					type="button"
					key={v}
					className="bar"
					disabled={!select}
					onClick={() => select?.(v)}
				>
					<span className="flex">
						{v}
						<span className="muted">{n} uses</span>
					</span>
					<div>
						<i
							style={{
								width: (n / counts[0][1]) * 100 + "%",
								background: [
									"#9472ff",
									"#589cff",
									"#39cfb0",
									"#f3b861",
									"#de85fa",
								][i % 5],
							}}
						/>
					</div>
				</button>
			))}
			{!counts.length && <p>No evidence yet.</p>}
		</>
	);
}
export function Overview({ rows, attempts, go, open, add }: Context) {
	const [weeks, set] = useState(26);
	const solved = rows.filter((r) => r.verdict === "Accepted");
	const stats = [
		new Set(solved.map(key)).size,
		rows.length,
		rows.filter((r) => r.code).length,
		attempts.length
			? Math.round(
					(attempts.filter((a) => a.correct).length / attempts.length) * 100,
				) + "%"
			: "—",
	];
	const activity = new Map(tally(rows.map((r) => day(new Date(r.date)))));
	const dates = Array.from({ length: weeks * 7 }, (_, i) => {
		const d = new Date();
		d.setDate(d.getDate() - d.getDay() - (weeks - 1) * 7 + i);
		return d;
	});
	const concepts = rows.flatMap((r) =>
		classify(r.code).filter((v) => !["Iteration", "Indexing"].includes(v)),
	);
	const top = tally(concepts)
		.slice(0, 4)
		.map(([v]) => v);
	return (
		<>
			<section className="hero">
				<Peak />
				<div>
					<h1>
						Become a better programmer<span>.</span>
					</h1>
					<p>Don’t just solve. Understand.</p>
					<div className="actions">
						<button type="button" className="primary" onClick={add}>
							<Plus />
							Import solution
						</button>
						<button
							type="button"
							className="secondary"
							onClick={() => go("Quiz Lab")}
						>
							Start quiz <ArrowRight />
						</button>
					</div>
				</div>
			</section>
			<div className="stats">
				{[CheckCheck, Files, ScanLine, Target].map((Icon, i) => {
					const bins = Array.from({ length: 14 }, (_, j) => {
						const d = day(new Date(Date.now() - (13 - j) * 86400000));
						return i === 3
							? attempts.filter((a) => a.correct && day(new Date(a.date)) === d)
									.length
							: (i === 0
									? solved
									: i === 2
										? rows.filter((r) => r.code)
										: rows
								).filter((r) => day(new Date(r.date)) === d).length;
					});
					return (
						<button
							type="button"
							key={Icon.displayName || i}
							className="card stat"
							style={{ color: ["#a78bff", "#60abff", "#40d7aa", "#ffc15e"][i] }}
							onClick={() =>
								go(["My Solutions", "My Solutions", "Analysis", "Quiz Lab"][i])
							}
						>
							<div className="actions">
								<Icon />
								{
									[
										"Problems solved",
										"Submissions",
										"Code scanned",
										"Quiz accuracy",
									][i]
								}
							</div>
							<b>{stats[i]}</b>
							<svg aria-hidden="true" viewBox="0 0 98 32">
								<title>Daily counts over two calendar weeks</title>
								<polyline
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinejoin="round"
									points={bins
										.map(
											(n, j) =>
												j * 7 + "," + (29 - (25 * n) / Math.max(1, ...bins)),
										)
										.join(" ")}
								/>
							</svg>
						</button>
					);
				})}
			</div>
			<div className="split">
				<section className="card">
					<div className="flex">
						<h2>
							<Activity />
							Coding activity
						</h2>
						<select
							aria-label="Activity range"
							value={weeks}
							onChange={(e) => set(+e.target.value)}
						>
							<option value="26">6 months</option>
							<option value="13">3 months</option>
							<option value="52">1 year</option>
						</select>
					</div>
					<div className="heat">
						<div className="days">
							<span>Mon</span>
							<span>Wed</span>
							<span>Fri</span>
						</div>
						<div
							className={weeks === 52 ? "grid year" : "grid"}
							style={{ gridTemplateColumns: "repeat(" + weeks + ",1fr)" }}
						>
							{dates.map((d, i) => {
								const n = activity.get(day(d)) || 0;
								return (
									<div
										key={day(d)}
										className={"sq c" + Math.min(n, 4)}
										style={{ opacity: d > new Date() ? 0 : 1 }}
										title={day(d) + " · " + n + " submissions"}
									>
										{i % 7 === 0 &&
											d.getDate() <= 7 &&
											i < dates.length - 7 && (
												<span>
													{d.toLocaleString("en", { month: "short" })}
												</span>
											)}
									</div>
								);
							})}
						</div>
					</div>
					<div className="flex legend">
						<span>
							{dates.reduce((s, d) => s + (activity.get(day(d)) || 0), 0)}{" "}
							submissions
						</span>
						<div className="actions">
							Less{" "}
							{[0, 1, 2, 3, 4].map((n) => (
								<i key={n} className={"sq c" + n} />
							))}{" "}
							More
						</div>
					</div>
				</section>
				<section className="card">
					<div className="flex">
						<h2>
							<Dna />
							Programming DNA
						</h2>
						<button
							type="button"
							aria-label="View DNA"
							onClick={() => go("Programming DNA")}
						>
							<ArrowRight />
						</button>
					</div>
					<Bars
						values={concepts.filter((c) => top.includes(c))}
						select={() => go("Programming DNA")}
					/>
				</section>
			</div>
			{top.length > 0 && (
				<section className="card insight">
					<div className="flex">
						<h2>
							<Dna />
							Coach insight
						</h2>
						<button
							type="button"
							className="link"
							onClick={() => go("Learning Roadmap")}
						>
							Roadmap <ArrowRight />
						</button>
					</div>
					<p>
						{top[0]} appears in {concepts.filter((v) => v === top[0]).length}{" "}
						local code scans.{" "}
						{attempts.some((v) => !v.correct)
							? "Your latest missed question covered " +
								attempts.find((v) => !v.correct)?.topic +
								". Try explaining that concept with a small example."
							: "Try explaining how this pattern handles the smallest valid input."}
					</p>
				</section>
			)}
			<section className="card">
				<div className="flex">
					<h2>Recent submissions</h2>
					<button
						type="button"
						className="link"
						onClick={() => go("My Solutions")}
					>
						View all <ArrowRight />
					</button>
				</div>
				<List rows={rows.slice(0, 5)} open={open} />
			</section>
		</>
	);
}
