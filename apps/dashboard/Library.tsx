import { solved } from "../../packages/data/stats";
import { useState } from "react";
import { type Context, List } from "./Overview";
import { submission, type Row, day } from "../../packages/data";
export function Library({
	rows,
	open,
	add,
	query,
	set,
}: Context & { query: string; set: (q: string) => void }) {
	const [filters, change] = useState<Record<string, string>>({});
	const [unique, dedupe] = useState(false);
	const [cards, toggle] = useState(false);
	const fields: Record<string, (r: Row) => string[]> = {
		Platform: (r) => [r.platform],
		Language: (r) => [r.language],
		Difficulty: (r) => [r.difficulty],
		Topic: (r) => r.tags,
		Verdict: (r) => [r.verdict],
		Favorites: (r) => (r.favorite ? ["Starred"] : []),
	};
	const filtered = rows.filter(
		(r) =>
			[r.title, r.code, r.notes, ...r.tags]
				.join(" ")
				.toLowerCase()
				.includes(query.toLowerCase()) &&
			Object.entries(fields).every(
				([k, f]) => !filters[k] || f(r).includes(filters[k]),
			) &&
			(!filters.date || day(new Date(r.date)) >= filters.date),
	);
	const visible = unique ? solved(filtered) : filtered;
	if (filters.order === "Oldest") visible.reverse();
	if (filters.order === "Title")
		visible.sort((a, b) => a.title.localeCompare(b.title));
	return (
		<section className="card">
			<div className="flex">
				<h2>
					{visible.length} {unique ? "solved problems" : "submissions"}
				</h2>
				<button type="button" className="primary" onClick={add}>
					Import solution
				</button>
			</div>
			<input
				placeholder="Search problems, tags, notes or code"
				value={query}
				onChange={(e) => set(e.target.value)}
			/>
			<div className="actions wrap">
				<label>
					<input
						type="checkbox"
						checked={unique}
						onChange={(e) => dedupe(e.target.checked)}
					/>{" "}
					Unique solves
				</label>
				{Object.entries({ ...fields, order: () => ["Oldest", "Title"] }).map(
					([k, f]) => (
						<select
							key={k}
							aria-label={k}
							onChange={(e) => change({ ...filters, [k]: e.target.value })}
						>
							<option value="">{k === "order" ? "Newest" : k}</option>
							{[...new Set(rows.flatMap(f))].filter(Boolean).map((v) => (
								<option key={v}>{v}</option>
							))}
						</select>
					),
				)}
				<input
					type="date"
					aria-label="From date"
					onChange={(e) => change({ ...filters, date: e.target.value })}
				/>
				<button
					type="button"
					className="secondary"
					onClick={() => toggle(!cards)}
				>
					{cards ? "List" : "Cards"}
				</button>
			</div>
			<div className={cards ? "cards" : ""}>
				<List rows={visible} open={open} />
			</div>
		</section>
	);
}
export function Import({
	save,
	result,
}: {
	result: RegExpExecArray | null;
	save: (r: Row) => Promise<void>;
}) {
	const [error, set] = useState("");
	return (
		<form
			onSubmit={async (e) => {
				e.preventDefault();
				const f = new FormData(e.currentTarget);
				try {
					const data = Object.fromEntries(f);
					if (!String(data.code).trim()) throw Error("Enter source code");
					await save(
						submission.parse({
							...data,
							date: new Date(String(data.date)).toISOString(),
							tags: String(data.tags)
								.split(",")
								.map((v) => v.trim())
								.filter(Boolean),
							id: result ? "lc-" + result[2] : crypto.randomUUID(),
							url: result
								? "https://leetcode.com/problems/" +
									result[1] +
									"/submissions/" +
									result[2] +
									"/"
								: undefined,
						}),
					);
				} catch (err) {
					set(String(err));
				}
			}}
		>
			<h2>Import solution</h2>
			{result && (
				<label>
					<input type="checkbox" required /> I own LeetCode submission #
					{result[2]}. I will verify its time, language and verdict below.
				</label>
			)}
			<p>
				Save completed practice or finished contests only. Code stays in this
				browser and is scanned locally.
			</p>
			<label>
				Problem title
				<input
					required
					name="title"
					defaultValue={result?.[1].replaceAll("-", " ")}
				/>
			</label>
			<div className="actions wrap">
				{Object.entries({
					platform: result ? ["LeetCode"] : ["LeetCode", "Codeforces", "Other"],
					language: [
						"Python",
						"C++",
						"JavaScript",
						"TypeScript",
						"Java",
						"C",
						"Rust",
						"Go",
						"Other",
					],
					verdict: [
						"Accepted",
						"Wrong answer",
						"Unverified",
						"Time limit exceeded",
					],
				}).map(([k, a]) => (
					<select
						defaultValue={result && k === "verdict" ? "Unverified" : undefined}
						aria-label={k}
						key={k}
						name={k}
					>
						{a.map((v) => (
							<option key={v}>{v}</option>
						))}
					</select>
				))}
			</div>
			<input name="difficulty" placeholder="Difficulty or rating" />
			<input name="tags" placeholder="Topics, comma separated" />
			<label>
				Submission time
				<input
					required
					type="datetime-local"
					name="date"
					defaultValue={
						day(new Date()) + "T" + new Date().toTimeString().slice(0, 5)
					}
				/>
			</label>
			<textarea required name="code" placeholder="Paste source code" rows={9} />
			{error}
			<button type="submit" className="primary">
				Save solution
			</button>
		</form>
	);
}
