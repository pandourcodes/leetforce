import { lazy, Suspense, useState } from "react";
import { Bars, List } from "./Overview";
import { classify, tally, risks } from "../../packages/data";
import type { Props } from "./main";
import { topics } from "../../packages/coach/topics";
import { modes } from "../../packages/traces";
const Graph = lazy(() => import("./Graph"));
export function Profile({ ctx, page }: { ctx: Props; page: string }) {
	const { rows, attempts, open, go } = ctx;
	const [picked, pick] = useState(""),
		[goal, set] = useState(""),
		[query, search] = useState("");
	const used = rows.flatMap((r) => classify(r.code));
	const misses = tally(attempts.filter((a) => !a.correct).map((a) => a.topic));
	const tagged = rows.flatMap((r) => r.tags);
	const all = Object.keys(topics);
	const risk = rows.flatMap((v) => risks(v.code));
	const list = rows.filter(
		(v) =>
			classify(v.code).includes(picked) ||
			v.tags.includes(picked) ||
			risks(v.code).includes(picked),
	);
	const answers = attempts.filter((a) => a.topic === picked);
	const detail = picked && (
		<section className="card">
			<h2>{picked}</h2>
			{Object.hasOwn(topics, picked) && <p>{topics[picked][4]}</p>}
			<p>
				{used.filter((t) => t === picked).length} code matches ·{" "}
				{tagged.filter((t) => t === picked).length} tags ·{" "}
				{answers.filter((a) => a.correct).length}/{answers.length} quiz answers
				correct
			</p>
			{modes.some((m) => m === picked) && (
				<button
					type="button"
					className="primary"
					onClick={() => {
						sessionStorage.topic = picked;
						go("Visualizer");
					}}
				>
					Visualize {picked}
				</button>
			)}
			<List rows={list.slice(0, 15)} open={open} />
		</section>
	);
	if (page === "Knowledge Map")
		return (
			<>
				<section className="card">
					<h2>Knowledge Map</h2>
					<p>
						Edges link a sample of your matching submissions to concepts. Purple
						indicates code matches, blue indicates tags only, and gray indicates
						unexplored concepts.
					</p>
					<input
						placeholder="Find concept"
						value={query}
						onChange={(e) => search(e.target.value)}
					/>
					<Suspense fallback="Building map…">
						<Graph
							rows={rows}
							names={all.filter((v) =>
								v.toLowerCase().includes(query.toLowerCase()),
							)}
							pick={pick}
						/>
					</Suspense>
				</section>
				{detail}
			</>
		);
	if (page === "Learning Roadmap") {
		const next: Record<string, string> = {
			Iteration: "Prefix sums",
			Indexing: "Two pointers",
			Sorting: "Binary search",
			"Hash map": "Sliding window",
			Stack: "Queue",
			Set: "Hash map",
			"Two pointers": "Sliding window",
			"Prefix sums": "Dynamic programming",
		};
		const suggestions = new Map<string, string>();
		for (const [v, n] of misses)
			if (all.includes(v)) suggestions.set(v, n + " missed answers");
		for (const v of tagged)
			if (all.includes(v) && !used.includes(v) && !suggestions.has(v))
				suggestions.set(
					v,
					"Tagged on a problem, without a detected code match",
				);
		for (const [v] of tally(used))
			if (next[v] && !used.includes(next[v]) && !suggestions.has(next[v]))
				suggestions.set(next[v], "Build on your use of " + v);
		if (goal) suggestions.set(goal, "Personal goal");
		return (
			<>
				<section className="card">
					<h2>Learning Roadmap</h2>
					<p>Pick a goal or explore recommendations from your history.</p>
					<select value={goal} onChange={(e) => set(e.target.value)}>
						<option value="">Choose goal</option>
						{all.map((v) => (
							<option key={v}>{v}</option>
						))}
					</select>
					{[...suggestions]
						.sort(([v], [w]) => Number(w === goal) - Number(v === goal))
						.map(([v, why]) => (
							<p key={v}>
								<button type="button" className="link" onClick={() => pick(v)}>
									{v}
								</button>{" "}
								· {why}
								<br />
								Practice · {topics[v][0]}
							</p>
						))}
				</section>
				{detail}
			</>
		);
	}
	return (
		<>
			<div className="split">
				<section className="card">
					<h2>Patterns in source code</h2>
					<p>
						Local heuristics, independent of problem tags. Select a bar for
						evidence.
					</p>
					<Bars values={used} select={pick} />
				</section>
				<section className="card">
					<h2>Languages</h2>
					<Bars values={rows.map((v) => v.language)} />
				</section>
			</div>
			{detail}
			<div className="split">
				<section className="card">
					<h2>Problem tags</h2>
					<Bars values={tagged} select={pick} />
				</section>
				<section className="card">
					<h2>Difficulty</h2>
					<Bars values={rows.map((v) => v.difficulty || "Unknown")} />
				</section>
			</div>
			<section className="card">
				<h2>Mistake DNA</h2>
				<p>
					Potential risks · {risk.length}. A pattern match alone cannot confirm
					a bug.
				</p>
				{tally(risk).map(([v, n]) => (
					<button
						type="button"
						className="link"
						key={v}
						onClick={() => {
							pick(v);
							window.scrollTo(0, 0);
						}}
					>
						{v} ({n})
					</button>
				))}
				<p>Recorded failures</p>
				<List
					open={open}
					rows={rows
						.filter((v) => /wrong|error|limit|failed/i.test(v.verdict))
						.slice(0, 15)}
				/>
			</section>
		</>
	);
}
