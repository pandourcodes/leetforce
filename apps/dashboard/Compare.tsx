import { useState, useEffect, useRef } from "react";
import { ArrowLeftRight, Download } from "lucide-react";
import { key, tally, type Row } from "../../packages/data";
import { summarize, snapshot, readSnapshot } from "../../packages/data/stats";
import { adapt, request } from "../../packages/data/platform";
import type { Props } from "./main";
type Pair = { left: Row[]; right: Row[]; a: string; b: string };
async function history(
	handle: string,
	signal: AbortSignal,
	progress: (s: string) => void,
) {
	const seen = new Map<string, Row>();
	for (let from = 1; ; from += 100) {
		signal.throwIfAborted();
		progress("Reading " + handle + " · " + seen.size + " submissions");
		const data: unknown[] = await request(
			{ handle, from, sources: false },
			signal,
		);
		for (const raw of data) {
			const row = adapt(raw);
			seen.set(row.id, row);
		}
		if (data.length < 100) return [...seen.values()];
		await new Promise((resolve) => setTimeout(resolve, 2300));
	}
}
function Results({ pair }: { pair: Pair }) {
	const { left, right, a, b } = pair;
	const x = summarize(left),
		y = summarize(right);
	const mine = new Set(x.problems.map(key)),
		theirs = new Set(y.problems.map(key));
	const [mode, set] = useState<keyof typeof x.groups>("Topics");
	const groups = [
		x.problems.filter((r) => theirs.has(key(r))),
		x.problems.filter((r) => !theirs.has(key(r))),
		y.problems.filter((r) => !mine.has(key(r))),
	];
	const [tab, choose] = useState(0);
	const first = new Map(tally(x.groups[mode])),
		second = new Map(tally(y.groups[mode]));
	const names = [...new Set([...first.keys(), ...second.keys()])].sort(
		(l, r) =>
			(first.get(r) || 0) +
			(second.get(r) || 0) -
			(first.get(l) || 0) -
			(second.get(l) || 0),
	);
	const max = Math.max(1, ...first.values(), ...second.values());
	return (
		<>
			<section className="card">
				<div className="versus">
					<strong>All time</strong>
					<strong>{a}</strong>
					<strong>{b}</strong>
				</div>
				{Object.entries(x.metrics).map(([label, n]) => (
					<div key={label} className="versus">
						<span>{label}</span>
						<b>{n ?? "—"}</b>
						<b>{y.metrics[label as keyof typeof y.metrics] ?? "—"}</b>
					</div>
				))}
				<p>
					Counts reflect available history. A missing problem rating is shown as
					—.
				</p>
				<div className="flex">
					<h2>Problem breakdown</h2>
					<select
						aria-label="Breakdown"
						value={mode}
						onChange={(e) => set(e.target.value as typeof mode)}
					>
						{Object.keys(x.groups).map((g) => (
							<option key={g}>{g}</option>
						))}
					</select>
				</div>
				{names.map((n) => (
					<div className="versus" key={n}>
						<span>{n}</span>
						{[first, second].map((m, i) => (
							<div key={i === 0 ? "first" : "second"}>
								{m.get(n) || 0}
								<i style={{ width: (100 * (m.get(n) || 0)) / max + "%" }} />
							</div>
						))}
					</div>
				))}
				{!names.length && <p>No matching data.</p>}
			</section>
			<section className="card">
				<h2>Problem overlap</h2>
				<div className="actions wrap">
					{["Both", "Only " + a, "Only " + b].map((title, i) => (
						<button
							type="button"
							key={title}
							className={tab === i ? "primary" : "secondary"}
							onClick={() => choose(i)}
						>
							{title} · {groups[i].length}
						</button>
					))}
				</div>
				{groups[tab].map((r) => (
					<p key={key(r)}>
						{r.url ? (
							<a target="_blank" rel="noreferrer" href={r.url}>
								{r.title} ↗
							</a>
						) : (
							r.title
						)}{" "}
						· {r.platform} · {r.difficulty || "Unrated"}
					</p>
				))}
				{!groups[tab].length && <p>No problems in this group.</p>}
			</section>
		</>
	);
}
export function Compare({ rows, db }: Props) {
	const [a, left] = useState(
			db.name === "CodeAmazing" ? localStorage.cf || "" : "",
		),
		[b, right] = useState("");
	const [pair, show] = useState<Pair>(),
		[status, report] = useState(""),
		[busy, lock] = useState(false);
	const job = useRef<AbortController | null>(null);
	useEffect(() => () => job.current?.abort(), []);
	async function run() {
		const me = a.trim(),
			peer = b.trim();
		const controller = new AbortController();
		job.current = controller;
		lock(true);
		show(undefined);
		try {
			const mine = me
				? await history(me, controller.signal, report)
				: rows.filter((r) => r.platform === "Codeforces");
			if (me) await new Promise((resolve) => setTimeout(resolve, 2300));
			const other = await history(peer, controller.signal, report);
			controller.signal.throwIfAborted();
			show({ left: mine, right: other, a: me || "Saved CF", b: peer });
			report("");
		} catch (e) {
			report(
				controller.signal.aborted ? "Canceled" : String(e) + " · Try again.",
			);
		} finally {
			lock(false);
		}
	}
	return (
		<>
			<section className="card">
				<h2>
					<ArrowLeftRight />
					Compare Codeforces profiles
				</h2>
				<p>
					Enter two public handles or leave the first blank to use your saved
					Codeforces submissions. Comparisons stay separate from your library.
				</p>
				<form
					onSubmit={(e) => {
						e.preventDefault();
						void run();
					}}
					className="compareForm"
				>
					<label>
						Your handle
						<input
							disabled={busy}
							value={a}
							placeholder="Saved Codeforces history"
							onChange={(e) => left(e.target.value)}
						/>
					</label>
					<label>
						Other handle
						<input
							disabled={busy}
							required
							value={b}
							placeholder="Codeforces username"
							onChange={(e) => right(e.target.value)}
						/>
					</label>
					{busy ? (
						<button type="button" onClick={() => job.current?.abort()}>
							Cancel
						</button>
					) : (
						<button
							type="submit"
							disabled={
								!b.trim() ||
								(!!a.trim() &&
									a.trim().toLowerCase() === b.trim().toLowerCase())
							}
							className="primary"
						>
							Compare profiles
						</button>
					)}
				</form>
				<p role="status">{status}</p>
				<details>
					<summary>Compare across platforms with a file</summary>
					<p>
						Share only with someone you trust. The comparison file includes
						titles, problem IDs, dates, verdicts, platforms, tags, difficulty
						and languages. Code and notes stay private.
					</p>
					<button
						type="button"
						className="secondary"
						onClick={() => {
							const link = document.createElement("a");
							link.download = "codeamazing-stats.json";
							link.href = URL.createObjectURL(
								new Blob([snapshot(rows)], { type: "application/json" }),
							);
							link.click();
							setTimeout(() => URL.revokeObjectURL(link.href), 5000);
						}}
					>
						<Download />
						Download my stats
					</button>
					<label>
						{" "}
						Compare with a friend's stats
						<input
							disabled={busy}
							type="file"
							accept=".json"
							onChange={async (e) => {
								const f = e.target.files?.[0];
								if (!f) return;
								show(undefined);
								try {
									show({
										left: rows,
										right: readSnapshot(JSON.parse(await f.text())),
										a: "My library",
										b: "Friend",
									});
									report("");
								} catch {
									report("Choose a valid CodeAmazing stats file.");
								}
							}}
						/>
					</label>
				</details>
			</section>
			{pair && <Results pair={pair} />}
		</>
	);
}
