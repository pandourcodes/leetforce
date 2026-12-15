import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { useLiveQuery } from "dexie-react-hooks";
import {
	LayoutDashboard,
	FolderCode,
	Settings,
	Search,
	Bell,
	Sun,
	Moon,
	PanelLeft,
	CodeXml,
	ChevronDown,
	Database,
	FlaskConical,
	X,
	Star,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
import { personal, sample, type Row, classify, key } from "../../packages/data";
import { seed } from "../../packages/data/demo";
import { Overview, List, type Context } from "./Overview";
import { Library, Import } from "./Library";
import { features, Review, Connections, Feature } from "./features";
import { useAuto } from "./auto";
const nav: Record<string, typeof Settings> = {
	Overview: LayoutDashboard,
	"My Solutions": FolderCode,
	...features,
	Settings,
};
export type Props = Context & {
	db: typeof personal;
	r?: Row;
	update: (patch: Partial<Row>) => void;
};
function App() {
	const [action] = useState(location.hash);
	const [result, clearResult] = useState(() =>
		/^#lc\/([a-z0-9-]{1,200})\/(\d{1,30})$/.exec(action),
	);
	const [demo, mode] = useState(
		!result &&
			!["#sync", "#import"].includes(action) &&
			localStorage.workspace !== "personal",
	);
	const db = demo ? sample : personal;
	const auto = useAuto(!demo);
	const [page, pageSet] = useState(
			action === "#sync" ? "Settings" : "Overview",
		),
		[id, select] = useState(""),
		[modal, show] = useState(result || action === "#import" ? "Import" : ""),
		[query, set] = useState(""),
		[error, fail] = useState("");
	useEffect(() => {
		if (modal !== "Import") clearResult(null);
	}, [modal]);
	const [collapsed, toggle] = useState(innerWidth < 850),
		[light, theme] = useState(localStorage.theme === "light");
	const snapshot = useLiveQuery(
		async () => ({
			db,
			rows: await db.rows.orderBy("date").reverse().toArray(),
			attempts: await db.attempts.orderBy("date").reverse().toArray(),
		}),
		[db],
	);
	const rows = snapshot?.db === db ? snapshot.rows : undefined;
	const attempts = snapshot?.db === db ? snapshot.attempts : undefined;
	useEffect(() => {
		if (!demo) localStorage.workspace = "personal";
		if (location.hash) history.replaceState(null, "", location.pathname);
		if (demo) seed().catch((e) => fail(String(e)));
		function shortcut(e: KeyboardEvent) {
			if (e.key === "Escape") show("");
			if ((e.ctrlKey || e.metaKey) && e.key === "k") {
				e.preventDefault();
				show("Search");
			}
		}
		function report(e: PromiseRejectionEvent) {
			fail(String(e.reason));
		}
		window.addEventListener("keydown", shortcut);
		window.addEventListener("unhandledrejection", report);
		return () => {
			window.removeEventListener("keydown", shortcut);
			window.removeEventListener("unhandledrejection", report);
		};
	}, [demo]);
	if (!rows || !attempts) return <p>Opening local library…</p>;
	function go(p: string) {
		pageSet(p);
		show("");
		set("");
		if (innerWidth < 850) toggle(true);
		window.scrollTo(0, 0);
	}
	function switchMode() {
		localStorage.workspace = demo ? "personal" : "demo";
		mode(!demo);
		select("");
		go("Overview");
	}
	function open(v: Row) {
		select(v.id);
		go("Solution");
	}
	const r = rows.find((v) => v.id === id) || rows[0];
	const ctx: Props = {
		rows,
		attempts,
		db,
		go,
		open,
		add: () => show("Import"),
		r,
		update: (patch) => {
			if (r) void db.rows.update(r.id, patch);
		},
	};
	return (
		<div className={(light ? "light " : "") + (collapsed ? "closed" : "")}>
			<aside>
				<div className="brand">
					<span>
						<CodeXml />
					</span>
					CodeAmazing
				</div>
				<nav>
					{Object.entries(nav).map(([name, Icon], i) => (
						<React.Fragment key={name}>
							{[0, 3, 8, 10].includes(i) && name !== "Settings" && (
								<small>
									{
										(
											{
												0: "Workspace",
												3: "Learning",
												8: "Practice",
												10: "Insights",
											} as Record<number, string>
										)[i]
									}
								</small>
							)}
							<button
								type="button"
								title={name}
								className={page === name ? "active" : ""}
								onClick={() => go(name)}
							>
								<Icon />
								<span>{name}</span>
							</button>
						</React.Fragment>
					))}
				</nav>
				<button
					type="button"
					className="profile"
					onClick={() => show("Profile")}
				>
					<b>{demo ? "D" : "L"}</b>
					<span>
						{demo ? "Demo workspace" : "My workspace"}
						<small>Local storage</small>
					</span>
					<ChevronDown />
				</button>
			</aside>
			<main>
				<header>
					<div className="actions">
						<button
							type="button"
							aria-label="Toggle navigation"
							onClick={() => toggle(!collapsed)}
						>
							<PanelLeft />
						</button>
						<strong>{page}</strong>
					</div>
					<div className="actions">
						<button
							type="button"
							className="search"
							onClick={() => {
								set("");
								show("Search");
							}}
						>
							<Search />
							<span>Search solutions…</span>
							<kbd>Ctrl K</kbd>
						</button>
						<button
							type="button"
							title="Storage and sync"
							className="status"
							onClick={() => go("Settings")}
						>
							<Database />
							<span>
								{!demo && auto.handle
									? auto.status.includes("Retrying")
										? "Sync error"
										: "Auto · " + auto.handle
									: "Local only"}
							</span>
						</button>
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
						<button
							type="button"
							aria-label="Notifications"
							onClick={() => show("Notifications")}
						>
							<Bell />
						</button>
					</div>
				</header>
				<article key={page + demo}>
					{demo && (
						<div className="demo flex">
							<span>
								<FlaskConical /> Demo mode · Sample data
							</span>
							<button type="button" onClick={switchMode}>
								Use my workspace →
							</button>
						</div>
					)}
					{error && (
						<button type="button" className="card" onClick={() => fail("")}>
							{error} ×
						</button>
					)}
					{page === "Overview" ? (
						<Overview {...ctx} />
					) : page === "My Solutions" ? (
						<Library {...ctx} query={query} set={set} />
					) : page === "Settings" ? (
						<>
							<section className="card">
								<h2>Workspace</h2>
								<p>
									Stored in this browser for this site. Export a backup before
									clearing site data.
								</p>
								<button
									type="button"
									className="secondary"
									onClick={switchMode}
								>
									{demo ? "Use my workspace" : "Explore demo"}
								</button>
							</section>
							{!demo && <Connections {...ctx} auto={auto} />}
							<section className="card">
								<h2>Data controls</h2>
								<p>
									Backups include source code and quiz history. Restore merges
									records and replaces matching IDs.
								</p>
								<div className="actions wrap">
									<button
										type="button"
										className="secondary"
										onClick={() => {
											const a = document.createElement("a");
											a.href = URL.createObjectURL(
												new Blob([JSON.stringify({ rows, attempts })], {
													type: "application/json",
												}),
											);
											a.download = "codeamazing.json";
											a.click();
											setTimeout(() => URL.revokeObjectURL(a.href), 5000);
										}}
									>
										Export JSON
									</button>
									<label>
										Restore JSON
										<input
											type="file"
											accept=".json"
											onChange={async (e) => {
												const f = e.target.files?.[0];
												if (f && confirm("Merge this backup?")) {
													await db.restore(JSON.parse(await f.text()));
													go("My Solutions");
												}
											}}
										/>
									</label>
									{!demo && (
										<button
											type="button"
											onClick={async () => {
												if (
													confirm("Delete all personal data from this browser?")
												) {
													auto.configure("");
													localStorage.removeItem("lcImport");
													await personal.delete();
													for (const k of ["workspace", "theme", "sync", "cf"])
														localStorage.removeItem(k);
													sessionStorage.removeItem("topic");
													location.reload();
												}
											}}
										>
											Delete personal data
										</button>
									)}
								</div>
							</section>
						</>
					) : page === "Solution" && r ? (
						<section className="card">
							<div className="flex">
								<h2>{r.title}</h2>
								<button
									type="button"
									onClick={() => ctx.update({ favorite: !r.favorite })}
								>
									<Star fill={r.favorite ? "gold" : "none"} />
									Favorite
								</button>
							</div>
							<p>
								{[
									r.platform,
									r.language,
									r.verdict,
									r.difficulty,
									new Date(r.date).toLocaleString(),
									r.runtime != null ? r.runtime + " ms" : "",
									r.memory != null ? r.memory + " bytes" : "",
								]
									.filter(Boolean)
									.join(" · ")}
							</p>
							{r.url && (
								<a href={r.url} target="_blank" rel="noreferrer">
									Problem ↗
								</a>
							)}
							<p>
								Tags · {r.tags.join(", ") || "Unavailable"}
								<br />
								Local pattern matches · {classify(r.code).join(", ") || "None"}
							</p>
							<select
								aria-label="Version"
								value={r.id}
								onChange={(e) => select(e.target.value)}
							>
								{rows
									.filter((v) => key(r) === key(v))
									.map((v) => (
										<option key={v.id} value={v.id}>
											{new Date(v.date).toLocaleString()} · {v.language}
										</option>
									))}
							</select>
							<Review key={r.id} {...ctx} r={r} />
							<textarea
								key={"notes" + r.id}
								placeholder="Personal notes · saved when you leave this field"
								defaultValue={r.notes}
								onBlur={(e) => ctx.update({ notes: e.target.value })}
							/>
							<button
								type="button"
								onClick={async () => {
									if (confirm("Delete this version and its quiz history?")) {
										await db.transaction(
											"rw",
											db.rows,
											db.attempts,
											async () => {
												await db.rows.delete(r.id);
												await db.attempts
													.filter((a) => a.source === r.id)
													.delete();
											},
										);
										go("My Solutions");
									}
								}}
							>
								Delete version
							</button>
						</section>
					) : (
						<Feature page={page} ctx={ctx} select={select} />
					)}
				</article>
			</main>
			{modal && (
				<div className="overlay" role="presentation">
					<section role="dialog" className="card dialog">
						<button
							type="button"
							className="close"
							aria-label="Close"
							onClick={() => show("")}
						>
							<X />
						</button>
						{modal === "Import" ? (
							<>
								{demo && <p>Saving to your personal workspace.</p>}
								<Import
									result={result}
									save={async (v) => {
										if (result && (await personal.rows.get(v.id)))
											throw Error(
												"Submission already saved. Open it in My Solutions.",
											);
										await personal.rows.add(v);
										if (demo) switchMode();
										open(v);
									}}
								/>
							</>
						) : modal === "Search" ? (
							<>
								<h2>Search solutions</h2>
								<input
									placeholder="Problem or code"
									value={query}
									onChange={(e) => set(e.target.value)}
								/>
								<List
									rows={rows
										.filter((r) =>
											(r.title + r.code)
												.toLowerCase()
												.includes(query.toLowerCase()),
										)
										.slice(0, 30)}
									open={open}
								/>
							</>
						) : modal === "Profile" ? (
							<button type="button" onClick={switchMode}>
								{demo ? "Use my workspace" : "Explore demo"}
							</button>
						) : (
							<>
								<h2>Notifications</h2>
								<p>
									{rows.filter((v) => !v.code).length} submissions without
									source code.
								</p>
								<button type="button" onClick={() => go("My Solutions")}>
									Open library
								</button>
							</>
						)}
					</section>
				</div>
			)}
		</div>
	);
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
