import { useState } from "react";
import { Upload } from "lucide-react";
import { readCsv } from "./importRows";
import { localProfile, profiles, type Profile } from "./profiles";
import type { PublicData } from "./leetcode";
import { historyCsv } from "./importRows";
export function HistoryImport({
	people,
	summaries,
	legacy,
	update,
}: {
	people: Profile[];
	summaries: PublicData[];
	legacy: number;
	update: (p: Profile) => void;
}) {
	const [msg, report] = useState("");
	async function upload(p: Profile, file?: File) {
		try {
			let next: Profile & { id: string };
			if (file?.name.toLowerCase().endsWith(".csv")) {
				const rows = readCsv(await file.text());
				if (
					p.rows.length &&
					!confirm("Replace the saved submission history for " + p.name + "?")
				)
					return;
				next = { ...p, rows, id: p.name.toLowerCase() };
				await profiles.put(next);
			} else next = await localProfile(p.name, file, !file);
			update(next);
			report(
				"Loaded " +
					next.rows.length +
					" entries for " +
					p.name +
					". See history above.",
			);
		} catch (e) {
			report(
				e instanceof Error && e.name !== "ZodError"
					? e.message
					: "Check the file columns, titles and dates.",
			);
		}
	}
	return (
		<section className="upload">
			<h2>
				<Upload />
				Add full history · optional
			</h2>
			<p>
				Public activity counts attempts. To see first-solve dates, exact monthly
				totals, milestones
				{people.length === 2 ? " and problems solved by both people" : ""}, add{" "}
				{people.length === 2 ? "a file per profile" : "your history"}. Results
				depend on how complete the file is.
			</p>
			<ol>
				<li>
					Download the CSV below. It includes recent public attempts when
					available. You can also use a CodeAmazing stats or backup JSON file.
				</li>
				<li>
					Open{" "}
					<a
						href="https://leetcode.com/progress/"
						target="_blank"
						rel="noreferrer"
					>
						LeetCode Practice History ↗
					</a>{" "}
					while signed in. Add missing attempts to the CSV, one per row. Use
					local time and keep the header.
				</li>
				<li>
					Save as CSV (UTF-8), then choose the file for the matching profile.
					Files stay in this browser.
				</li>
			</ol>
			<div className="pair">
				{people.map((p, i) => (
					<div key={p.name}>
						<a
							download={p.name + "-history.csv"}
							href={
								"data:text/csv;charset=utf-8," +
								encodeURIComponent(
									historyCsv(summaries[i].profile?.recentSubmissions || []),
								)
							}
						>
							Download {p.name} CSV ·{" "}
							{summaries[i].profile?.recentSubmissions.length || "blank"}{" "}
							{summaries[i].profile?.recentSubmissions.length
								? summaries[i].profile?.recentSubmissions.length === 1
									? "recent attempt"
									: "recent attempts"
								: "template"}
						</a>
						<label>
							History for {p.name}
							<input
								type="file"
								accept=".json,.csv"
								onChange={(e) => {
									const file = e.target.files?.[0];
									if (file) void upload(p, file);
									e.target.value = "";
								}}
							/>
						</label>
						{legacy > 0 && i === 0 && (
							<button type="button" onClick={() => upload(p)}>
								Use {legacy} previously saved entries
							</button>
						)}
					</div>
				))}
			</div>
			{msg && <p role="status">{msg}</p>}
		</section>
	);
}
