import { useState } from "react";
import type { Props } from "./main";
import { topics } from "../../packages/coach/topics";
import { classify, type Row, key } from "../../packages/data";
type Question = { row: Row; topic: string; choices: string[] };
export function Quiz({ rows, db, attempts, open }: Props) {
	const [problem, filter] = useState(""),
		[lang, language] = useState(""),
		[topic, pick] = useState(""),
		[count, size] = useState(5),
		[queue, start] = useState<Question[]>([]),
		[answer, mark] = useState(""),
		[score, points] = useState(0),
		[total, set] = useState(0);
	const pool = new Map<string, Row>();
	for (const row of rows.filter(
		(v) =>
			v.verdict === "Accepted" &&
			(!lang || lang === v.language) &&
			(!problem || problem === key(v)),
	))
		for (const t of [...classify(row.code), ...row.tags])
			if (Object.hasOwn(topics, t) && !pool.has(t)) pool.set(t, row);
	function begin() {
		const q = [...pool]
			.filter(([t]) => !topic || topic === t)
			.map(([t, row]) => ({
				topic: t,
				row,
				choices: topics[t].slice(1, 4).sort(() => Math.random() - 0.5),
				priority:
					(attempts.find((v) => v.topic === t)?.correct ? 1 : 0) +
					Math.random(),
			}))
			.sort((a, b) => a.priority - b.priority)
			.slice(0, count);
		start(q);
		points(0);
		set(q.length);
	}
	const current = queue[0];
	if (current) {
		const [prompt, right, , , why] = topics[current.topic];
		return (
			<section className="card">
				<p>
					{total - queue.length + 1} of {total} · {current.topic} ·{" "}
					<button
						type="button"
						className="link"
						onClick={() => open(current.row)}
					>
						{current.row.title}
					</button>
				</p>
				<h2>{prompt}</h2>
				{current.choices.map((c) => (
					<p key={c}>
						<button
							type="button"
							className="secondary"
							disabled={!!answer}
							onClick={async () => {
								mark(c);
								if (c === right) points(score + 1);
								await db.attempts.add({
									id: crypto.randomUUID(),
									date: new Date().toISOString(),
									source: current.row.id,
									topic: current.topic,
									correct: c === right,
								});
							}}
						>
							{c}
						</button>
					</p>
				))}
				{answer && (
					<>
						<p>
							{answer === right ? "Correct" : "Correct answer · " + right}.{" "}
							{why}
						</p>
						<button
							type="button"
							className="primary"
							onClick={() => {
								mark("");
								start(queue.slice(1));
							}}
						>
							{queue.length === 1 ? "Finish" : "Next question"}
						</button>
					</>
				)}
			</section>
		);
	}
	return (
		<section className="card">
			<h2>
				{total ? "Result · " + score + " / " + total : "Personalized practice"}
			</h2>
			<p>
				One local question per available concept from accepted code and tags.
				Missed concepts get priority.
			</p>
			<div className="actions wrap">
				<select
					aria-label="Problem"
					value={problem}
					onChange={(e) => {
						filter(e.target.value);
						pick("");
					}}
				>
					<option value="">All problems</option>
					{[...new Map(rows.map((v) => [key(v), v.title])).entries()].map(
						([k, t]) => (
							<option key={k} value={k}>
								{t}
							</option>
						),
					)}
				</select>
				<select
					aria-label="Language"
					value={lang}
					onChange={(e) => {
						language(e.target.value);
						pick("");
					}}
				>
					<option value="">All languages</option>
					{[...new Set(rows.map((v) => v.language))].map((v) => (
						<option key={v}>{v}</option>
					))}
				</select>
				<select
					aria-label="Topic"
					value={topic}
					onChange={(e) => pick(e.target.value)}
				>
					<option value="">Mixed</option>
					{[...pool.keys()].map((v) => (
						<option key={v}>{v}</option>
					))}
				</select>
				<select
					aria-label="Questions"
					value={count}
					onChange={(e) => size(+e.target.value)}
				>
					{[1, 3, 5, 10].map((n) => (
						<option key={n} value={n}>
							Up to {n}
						</option>
					))}
				</select>
				<button
					type="button"
					className="primary"
					disabled={!pool.size}
					onClick={begin}
				>
					Begin quiz
				</button>
			</div>
			{!pool.size && (
				<p>
					No matching questions. Import accepted code with a supported concept
					or broaden filters.
				</p>
			)}
			<h2>Recent answers</h2>
			{attempts.slice(0, 10).map((a) => (
				<p key={a.id}>
					{a.topic} · {a.correct ? "Correct" : "Missed"} ·{" "}
					{new Date(a.date).toLocaleString()}
				</p>
			))}
		</section>
	);
}
