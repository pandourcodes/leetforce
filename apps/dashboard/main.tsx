import { LeetCode } from "./PublicProfile";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
	ArrowRight,
	ArrowLeftRight,
	ChartNoAxesColumn,
	CodeXml,
	House,
	Sun,
	Moon,
	RefreshCw,
	ChevronLeft,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
import { useLiveQuery } from "dexie-react-hooks";
import { personal, submission } from "../../packages/data";
import {
	history as recent,
	load,
	profiles,
	platforms,
	handle,
	type Platform,
	type Profile,
} from "./profiles";
import { StatsPanel } from "./StatsPanel";
let linked = /^#lc\/([a-z0-9-]{1,200})\/(\d{1,30})$/.exec(location.hash);
function Logo({ platform }: { platform: Platform }) {
	return (
		<span className={platform === "Codeforces" ? "cf" : "lc"}>
			{platform === "Codeforces" ? <ChartNoAxesColumn /> : <CodeXml />}
		</span>
	);
}
function App() {
	const [light, theme] = useState(localStorage.theme === "light");
	const [compare, mode] = useState(false),
		[platform, choose] = useState<Platform>(
			linked || location.hash === "#import" ? "LeetCode" : "Codeforces",
		);
	const [data, show] = useState<Profile[]>([]),
		[message, report] = useState(""),
		[busy, lock] = useState(false);
	const [auto, watch] = useState(true),
		[updated, stamp] = useState("");
	const job = useRef<AbortController | null>(null);
	const names = useLiveQuery(() => profiles.toArray(), []) || [];
	const legacy =
		useLiveQuery(
			() => personal.rows.filter((r) => r.platform === "LeetCode").count(),
			[],
		) || 0;
	const [entry, enter] = useState(!!linked || location.hash === "#import");
	const current = data[0];
	useEffect(() => {
		if (!auto || !current || compare || current.platform !== "Codeforces")
			return;
		const controller = new AbortController();
		const timer = setTimeout(async () => {
			try {
				const rows = await recent(
					current.name,
					controller.signal,
					() => {},
					current.rows,
				);
				if (!controller.signal.aborted) {
					show([{ ...current, rows }]);
					stamp(new Date().toLocaleTimeString());
					report("");
				}
			} catch {
				if (!controller.signal.aborted) {
					report("Could not refresh submissions. Retrying in one minute.");
					show([{ ...current }]);
				}
			}
		}, 60000);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	}, [auto, current, compare]);
	function reset(next: boolean) {
		if (current) remember({ ...last, [current.platform]: current.name });
		linked = null;
		job.current?.abort();
		job.current = null;
		show([]);
		mode(next);
		report("");
		lock(false);
		enter(false);
		stamp("");
		window.scrollTo(0, 0);
	}
	async function submit(form: HTMLFormElement, provider: Platform) {
		const fields = new FormData(form);
		const controller = new AbortController();
		job.current = controller;
		lock(true);
		report("");
		try {
			const inputs = compare ? ["a", "b"] : ["a"];
			const handles = inputs.map((k) =>
				handle(String(fields.get(k)), provider),
			);
			if (compare && handles[0].toLowerCase() === handles[1].toLowerCase())
				throw Error("Choose two different profiles.");
			const results: Profile[] = [];
			for (const i of inputs.keys()) {
				if (entry && provider === "LeetCode" && !compare) {
					const name = handles[i],
						id = name.toLowerCase();
					const prior = await profiles.get(id);
					const row = submission.parse({
						id: linked ? "lc-" + linked[2] : crypto.randomUUID(),
						title: fields.get("title"),
						platform: provider,
						language: fields.get("language"),
						difficulty: fields.get("difficulty"),
						date: new Date(String(fields.get("date"))).toISOString(),
						code: "",
						tags: String(fields.get("tags"))
							.split(",")
							.map((t) => t.trim())
							.filter(Boolean),
						verdict: fields.get("verdict"),
					});
					const profile = {
						id,
						name,
						platform: provider,
						rows: [row, ...(prior?.rows || []).filter((v) => v.id !== row.id)],
					};
					controller.signal.throwIfAborted();
					await profiles.put(profile);
					results.push(profile);
				} else
					results.push(
						await load(provider, handles[i], controller.signal, (v) => {
							if (job.current === controller) report(v);
						}),
					);
				controller.signal.throwIfAborted();
			}
			choose(provider);
			show(results);
			report("");
			stamp(new Date().toLocaleTimeString());
			window.scrollTo(0, 0);
		} catch (e) {
			if (job.current === controller)
				report(
					e instanceof SyntaxError
						? "Choose a valid JSON file."
						: e instanceof Error && e.name !== "ZodError"
							? e.message
							: "This file needs CodeAmazing submission history. Check its format.",
				);
		} finally {
			if (job.current === controller) lock(false);
		}
	}
	function inputs(provider: Platform, k: string) {
		const lc = provider === "LeetCode";
		return (
			<div className="field" key={provider + k}>
				<label>
					{compare
						? k === "a"
							? "First profile"
							: "Second profile"
						: lc
							? "Username or profile URL"
							: "Handle or profile URL"}
					<input
						required
						list={lc ? "saved" : undefined}
						name={k}
						placeholder={lc ? "LeetCode username" : "Codeforces handle"}
						defaultValue={compare && k === "a" ? last[provider] || "" : ""}
					/>
				</label>
			</div>
		);
	}
	const [last, remember] = useState<Partial<Record<Platform, string>>>({});

	function form(provider: Platform) {
		const lc = provider === "LeetCode";
		return (
			<form
				key={provider + compare}
				onSubmit={(e) => {
					e.preventDefault();
					void submit(e.currentTarget, provider);
				}}
			>
				<h2>
					<Logo platform={provider} />
					{provider}
				</h2>
				<p>
					{lc
						? "See public solves and contest stats. Only your username goes to Alfa LeetCode API."
						: "Fetch public submissions, ratings and contest results by username."}
				</p>
				<div className={compare ? "pair" : ""}>
					{inputs(provider, "a")}
					{compare && inputs(provider, "b")}
				</div>
				{lc && entry && !compare && (
					<>
						<label>
							Problem
							<input
								required
								name="title"
								defaultValue={linked?.[1].replaceAll("-", " ")}
							/>
						</label>
						<label>
							Submitted at
							<input type="datetime-local" name="date" required />
						</label>
						<label>
							Verdict
							<select name="verdict" required defaultValue="">
								<option value="">Select verdict</option>
								<option>Accepted</option>
								<option>Wrong answer</option>
								<option>Time limit exceeded</option>
							</select>
						</label>
						<label>
							Difficulty
							<select name="difficulty">
								<option value="">Unknown</option>
								<option>Easy</option>
								<option>Medium</option>
								<option>Hard</option>
							</select>
						</label>
						<label>
							Language
							<input name="language" />
						</label>
						<label>
							Topics
							<input name="tags" placeholder="Arrays, sorting" />
						</label>
					</>
				)}

				<button className="primary" disabled={busy} type="submit">
					{compare
						? "Compare profiles"
						: lc
							? entry
								? "Save submission"
								: "View LeetCode profile"
							: "View profile"}
					<ArrowRight />
				</button>
				{lc && entry && !compare && (
					<button type="button" onClick={() => enter(false)}>
						Back to profile lookup
					</button>
				)}
			</form>
		);
	}
	return (
		<div className={light ? "light" : ""}>
			<header>
				<div>
					<button type="button" className="brand" onClick={() => reset(false)}>
						<span>
							<CodeXml />
						</span>
						CodeAmazing
					</button>
					<nav>
						<button
							type="button"
							className={!compare ? "on" : ""}
							onClick={() => reset(false)}
						>
							<House />
							Overview
						</button>
						<button
							type="button"
							className={compare ? "on" : ""}
							onClick={() => reset(true)}
						>
							<ArrowLeftRight />
							Compare
						</button>
					</nav>
					<button
						type="button"
						aria-label="Switch theme"
						onClick={() => {
							localStorage.theme = light ? "dark" : "light";
							theme(!light);
						}}
					>
						{light ? <Moon /> : <Sun />}
					</button>
				</div>
			</header>
			<main className={current ? "" : "home"}>
				{!current ? (
					<>
						<div className="intro">
							<h1>
								{compare ? "Compare profiles" : "Explore your coding progress"}
								<em>.</em>
							</h1>
							<p>
								{compare
									? "See who solved what, when, and how often."
									: "Choose a platform to see your records, milestones and solved problems."}
							</p>
						</div>
						<datalist id="saved">
							{names.map((n) => (
								<option key={n.id} value={n.name} />
							))}
						</datalist>
						{compare ? (
							<>
								<div className="tabs">
									{platforms.map((v) => (
										<button
											type="button"
											disabled={busy}
											key={v}
											className={platform === v ? "on" : ""}
											onClick={() => {
												choose(v);
												report("");
											}}
										>
											{v}
										</button>
									))}
								</div>
								{form(platform)}
							</>
						) : (
							<div className="pair entry">{platforms.map(form)}</div>
						)}
						{names.length > 0 && !compare && (
							<div className="actions">
								<small>Saved LeetCode profiles · opens public stats</small>
								{names.map((n) => (
									<button
										type="button"
										disabled={busy}
										key={n.id}
										onClick={() => {
											choose("LeetCode");
											show([n]);
											report("");
										}}
									>
										{n.name}
									</button>
								))}
							</div>
						)}
					</>
				) : (
					<div className="line">
						<button type="button" onClick={() => reset(compare)}>
							<ChevronLeft />
							Change {compare ? "profiles" : "profile"}
						</button>
						{!compare && (
							<div className="actions">
								{current.platform === "Codeforces" && (
									<button
										type="button"
										aria-pressed={auto}
										onClick={() => watch(!auto)}
									>
										<RefreshCw />
										{auto ? "Auto-refresh on" : "Refresh paused"} · {updated}
									</button>
								)}
								<button
									type="button"
									className="primary"
									onClick={() => reset(true)}
								>
									Compare
									<ArrowLeftRight />
								</button>
							</div>
						)}
					</div>
				)}
				{(busy || message) && (
					<section role="status" className="line">
						{message || "Loading…"}
						{busy && (
							<button type="button" onClick={() => reset(compare)}>
								Cancel
							</button>
						)}
					</section>
				)}
				{current &&
					(current.platform === "LeetCode" ? (
						<LeetCode
							data={data}
							legacy={legacy}
							update={(next) =>
								show((old) => old.map((p) => (p.name === next.name ? next : p)))
							}
						/>
					) : (
						<StatsPanel p={current} other={data[1]} />
					))}
			</main>
		</div>
	);
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
