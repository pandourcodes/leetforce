import { useState } from "react";
import { Upload } from "lucide-react";
import { readCsv } from "./importRows";
import { localProfile, profiles, type Profile } from "./profiles";
const template =
	"title,date,verdict,language,difficulty,tags\r\nTwo Sum,2025-01-04 13:30,Accepted,Python,Easy,Array|Hash Table\r\n";
export function HistoryImport({
	people,
	legacy,
	update,
}: {
	people: Profile[];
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
			<p>
				Only adding one result?{" "}
				<a href="/#import" target="_blank" rel="noreferrer">
					Log a submission ↗
				</a>
			</p>
			<ol>
				<li>
					Use a CodeAmazing stats or backup JSON file, or{" "}
					<a
						download="leetcode-history.csv"
						href={"data:text/csv;charset=utf-8," + encodeURIComponent(template)}
					>
						download the CSV template
					</a>
					.
				</li>
				<li>
					For CSV, replace the sample row with one row per attempt from{" "}
					<a
						target="_blank"
						rel="noreferrer"
						href="https://leetcode.com/submissions/"
					>
						your LeetCode submissions
					</a>
					. Use local dates and include failed attempts for accurate acceptance
					rates.
				</li>
				<li>
					Choose the matching file below. It stays in this browser. Never
					include passwords, cookies or source code.
				</li>
			</ol>
			<div className="pair">
				{people.map((p, i) => (
					<div key={p.name}>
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
