import { useState } from "react";
import { Trophy, Layers, CalendarDays } from "lucide-react";
import { day, type Row } from "../../packages/data";
import { summarize, milestones } from "../../packages/data/stats";
import { Bars, List, type Context } from "./Overview";
export function Awards({
	rows,
	compact = false,
}: {
	rows: Row[];
	compact?: boolean;
}) {
	const goals = milestones(rows).sort(
		(a, b) => Math.min(1, b.value / b.goal) - Math.min(1, a.value / a.goal),
	);
	return (
		<div className="awards">
			{goals
				.slice(0, compact ? 3 : goals.length)
				.map(({ title, value, goal, unit }) => (
					<div key={title} className={value >= goal ? "earned" : ""}>
						<Trophy />
						<div>
							<strong>{title}</strong>
							<small>
								{value >= goal ? "Earned · " + goal : value + " / " + goal}{" "}
								{unit}
							</small>
						</div>
					</div>
				))}
		</div>
	);
}
export function Progress({
	rows,
	open,
}: {
	rows: Row[];
	open: Context["open"];
}) {
	const [period, set] = useState(0),
		[offset, shift] = useState(0),
		[group, change] = useState("Topics"),
		[picked, pick] = useState("");
	const end = new Date();
	end.setHours(0, 0, 0, 0);
	end.setDate(end.getDate() + 1 - offset * period);
	const start = new Date(end);
	start.setDate(start.getDate() - period);
	const subset = period
		? rows.filter((r) => new Date(r.date) >= start && new Date(r.date) < end)
		: rows;
	const s = summarize(subset);
	const field = group as keyof typeof s.groups;
	const matched = s.problems.filter((r) =>
		summarize([r]).groups[field].includes(picked),
	);
	const range = period
		? day(start) + " – " + day(new Date(+end - 1))
		: "All time";
	const report = [
		range,
		...Object.entries(s.metrics).map(([k, v]) => k + " · " + (v ?? "—")),
		...s.problems.map((r) =>
			[r.title, r.platform, r.difficulty, r.tags.join(", ")].join(" · "),
		),
	].join("\n");
	return (
		<>
			<section className="card">
				<div className="flex wrap">
					<h2>
						<CalendarDays />
						Solving history
					</h2>
					<div className="actions wrap">
						<select
							aria-label="Time range"
							value={period}
							onChange={(e) => {
								set(+e.target.value);
								shift(0);
								pick("");
							}}
						>
							<option value="0">All time</option>
							<option value="7">7 days</option>
							<option value="30">30 days</option>
							<option value="365">365 days</option>
						</select>
						{period > 0 && (
							<>
								<button type="button" onClick={() => shift(offset + 1)}>
									Earlier
								</button>
								<button
									type="button"
									disabled={!offset}
									onClick={() => shift(offset - 1)}
								>
									Later
								</button>
							</>
						)}
						<a
							download="progress.txt"
							href={
								"data:text/plain;charset=utf-8," + encodeURIComponent(report)
							}
						>
							Export report
						</a>
					</div>
				</div>
				<p>
					{range} · {s.problems.length} unique solves · {subset.length}{" "}
					submissions · {s.days} active days
				</p>
				<div className="actions wrap">
					{Object.keys(s.groups).map((g) => (
						<button
							type="button"
							key={g}
							className={group === g ? "primary" : "secondary"}
							onClick={() => {
								change(g);
								pick("");
							}}
						>
							{g}
						</button>
					))}
				</div>
				<Bars values={s.groups[field]} select={pick} />
				<p>
					Each problem counts once using its latest accepted submission in this
					period. A problem can have several topics.
				</p>
				{picked && (
					<>
						<h2>
							<Layers />
							{picked} · {matched.length}
						</h2>
						<List rows={matched} open={open} />
					</>
				)}
			</section>
			<section className="card">
				<h2>
					<Trophy />
					All-time achievements
				</h2>
				<p>
					Milestones earned from your saved history. Highest Codeforces problem
					rating solved · {summarize(rows).peak || "—"}
				</p>
				<Awards rows={rows} />
			</section>
		</>
	);
}
