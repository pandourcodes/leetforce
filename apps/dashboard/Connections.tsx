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
		[sources, check] = useState(false),
		[status, report] = useState(localStorage.sync || ""),
		[busy, lock] = useState(false);
	const job = useRef<AbortController | null>(null);
	useEffect(() => () => job.current?.abort(), []);
	async function sync() {
		lock(true);
		const controller = new AbortController();
		job.current = controller;
		const { signal } = controller;
		let count = 0;
		try {
			localStorage.cf = handle;
			while (true) {
				report("Fetching records after " + count + "…");
				const data: unknown[] = await request(
					{ handle, sources, from: count + 1 },
					signal,
				);
				const rows = data.map(adapt);
				signal.throwIfAborted();
				await db.transaction("rw", db.rows, async () => {
					const old = await db.rows.bulkGet(rows.map((r) => r.id));
					await db.rows.bulkPut(rows.map((r, i) => merge(old[i], r)));
				});
				count += rows.length;
				if (rows.length < 100) break;
				await new Promise((resolve) => setTimeout(resolve, 2300));
				signal.throwIfAborted();
			}
			localStorage.sync =
				count + " records checked · " + new Date().toLocaleString();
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
					checked={sources}
					disabled={busy}
					onChange={(e) => check(e.target.checked)}
				/>{" "}
				Request my source code with local API credentials
			</label>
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
						Watching {auto.handle} · {auto.status}
					</p>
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
						auto.configure(handle.trim(), sources);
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
