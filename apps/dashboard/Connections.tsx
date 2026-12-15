import { useState, useRef, useEffect } from "react";
import type { Props } from "./main";
import { adapt, merge, request } from "../../packages/data/platform";
import type { useAuto } from "./auto";
export function Connections({
	db,
	add,
	auto,
}: Props & { auto: ReturnType<typeof useAuto> }) {
	const [handle, set] = useState(localStorage.cf || ""),
		[sources, check] = useState(auto.sources),
		[ready, readySet] = useState<boolean | null>(null),
		[setupError, setupFail] = useState(""),
		[status, report] = useState(localStorage.sync || ""),
		[busy, lock] = useState(false);
	const job = useRef<AbortController | null>(null);
	useEffect(() => () => job.current?.abort(), []);
	useEffect(() => {
		fetch("/cf-ready", { cache: "no-store" })
			.then(async (res) => {
				if (!res.ok) throw Error();
				const data = await res.json();
				readySet(data.ready === true);
				if (!data.ready) check(false);
			})
			.catch(() => {
				readySet(false);
				setupFail(
					"Could not reach the local credential check. Restart CodeAmazing.",
				);
			});
	}, []);
	async function sync() {
		lock(true);
		const controller = new AbortController();
		job.current = controller;
		const { signal } = controller;
		let count = 0,
			received = 0;
		try {
			localStorage.cf = handle;
			while (true) {
				report("Fetching records after " + count + "…");
				const data: unknown[] = await request(
					{
						handle: handle.trim(),
						sources: sources && ready === true,
						from: count + 1,
					},
					signal,
				);
				const rows = data.map(adapt);
				signal.throwIfAborted();
				await db.transaction("rw", db.rows, async () => {
					const old = await db.rows.bulkGet(rows.map((r) => r.id));
					await db.rows.bulkPut(rows.map((r, i) => merge(old[i], r)));
				});
				received += rows.filter((r) => r.code).length;
				count += rows.length;
				if (rows.length < 100) break;
				await new Promise((resolve) => setTimeout(resolve, 2300));
				signal.throwIfAborted();
			}
			localStorage.sync =
				count +
				" records checked · " +
				(sources ? received + " with source · " : "") +
				+new Date().toLocaleString();
			report(localStorage.sync);
		} catch (e) {
			report(
				(signal.aborted ? "Canceled" : String(e)) +
					" · " +
					count +
					" processed. Retry with Sync.",
			);
		} finally {
			lock(false);
		}
	}
	return (
		<section className="card">
			<h2>Codeforces</h2>
			<p>
				Sync requests your public submission history from Codeforces through the
				local server. Only import your own account. Disconnect keeps saved
				solutions.
			</p>
			<input
				disabled={busy}
				placeholder="Your Codeforces handle"
				value={handle}
				onChange={(e) => set(e.target.value)}
			/>
			<label>
				<input
					type="checkbox"
					checked={sources && ready === true}
					disabled={busy || !ready}
					onChange={(e) => check(e.target.checked)}
				/>{" "}
				Request my source code with local API credentials
			</label>
			{ready === false ? (
				<p>
					{setupError ||
						"Source code requires a Codeforces API key and secret. Public history still works."}{" "}
					<a
						href="https://codeforces.com/settings/api"
						target="_blank"
						rel="noreferrer"
					>
						Create an API key
					</a>{" "}
					for this handle. Save the pair as CF_KEY and CF_SECRET in{" "}
					<code>D:\CodeAmazing\.env.local</code>, then restart the server. Keep
					both private.
				</p>
			) : ready ? (
				<p>
					Credentials configured. Use the handle that owns this key. Select
					source and run Sync history to update earlier records.
				</p>
			) : (
				<p>Checking local setup…</p>
			)}
			<div className="actions wrap">
				{busy ? (
					<button type="button" onClick={() => job.current?.abort()}>
						Cancel
					</button>
				) : (
					<>
						<button
							type="button"
							className="primary"
							disabled={!handle}
							onClick={sync}
						>
							Sync history
						</button>
						<button
							type="button"
							onClick={() => {
								auto.configure("");
								localStorage.removeItem("cf");
								localStorage.removeItem("sync");
								set("");
								check(false);
								report("");
							}}
						>
							Disconnect
						</button>
					</>
				)}
			</div>
			<p role="status">{status}</p>
			<p>
				Auto-sync imports history, then checks for new submissions every minute
				while your personal dashboard is open. It resumes on reopening. The
				source option above applies when you enable it.
			</p>
			{auto.handle ? (
				<>
					<p>
						Watching {auto.handle} ·{" "}
						{auto.sources ? "Source requested" : "Public history"} ·{" "}
						{auto.status}
					</p>
					{sources !== auto.sources && (
						<button
							type="button"
							className="primary"
							onClick={() =>
								auto.configure(auto.handle, sources && ready === true)
							}
						>
							Apply to auto-sync
						</button>
					)}
					<button
						type="button"
						className="secondary"
						onClick={() => auto.configure("")}
					>
						Stop auto-sync
					</button>
				</>
			) : (
				<button
					type="button"
					className="primary"
					disabled={busy || !handle.trim()}
					onClick={() => {
						localStorage.cf = handle.trim();
						auto.configure(handle.trim(), sources && ready === true);
					}}
				>
					Enable auto-sync
				</button>
			)}
			<h2>LeetCode</h2>
			<p>
				Load apps/extension in Chrome and enable result links in its popup. When
				a submission URL opens, the extension saves the link locally. Open it
				from the popup to verify ownership and paste code. LeetCode account
				history and verdicts are not fetched. This app never reads your login
				session.
			</p>
			<button type="button" className="secondary" onClick={add}>
				Paste solution
			</button>
		</section>
	);
}
