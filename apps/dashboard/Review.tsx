import { lazy, Suspense, useState } from "react";
import type { Props } from "./main";
import { classify, key, risks, type Row } from "../../packages/data";
import { coach, decode, explain } from "../../packages/coach";
const Code = lazy(() => import("./Editor"));
export function Review({ r, update, rows, go }: Props & { r: Row }) {
	const [message, set] = useState(""),
		[busy, lock] = useState(false),
		[compare, pick] = useState("");
	const cached =
		decode(r.review) ||
		decode(
			rows.find(
				(v) =>
					v.review &&
					v.code === r.code &&
					v.title === r.title &&
					v.language === r.language,
			)?.review,
		);
	const options = [
		["Minimal changes", cached?.minimal],
		["Improved", cached?.improved],
		["Alternative", cached?.alternative],
		...rows
			.filter((v) => v.id !== r.id && v.code && key(v) === key(r))
			.map((v) => [new Date(v.date).toLocaleString(), v.code]),
	].filter((v) => v[1]);
	if (!r.code)
		return (
			<>
				<p>Source unavailable. Attach your own completed submission.</p>
				<form
					onSubmit={(e) => {
						e.preventDefault();
						update({ code: String(new FormData(e.currentTarget).get("code")) });
					}}
				>
					<textarea required maxLength={200000} name="code" />
					<button type="submit" className="primary">
						Attach code
					</button>
				</form>
			</>
		);
	return (
		<>
			<div className="actions wrap">
				<button
					type="button"
					className="secondary"
					onClick={async () => {
						await navigator.clipboard.writeText(r.code);
						set("Copied");
					}}
				>
					Copy code
				</button>
				<button
					type="button"
					onClick={() => document.querySelector(".editor")?.requestFullscreen()}
				>
					Fullscreen
				</button>
				{options.length > 0 && (
					<select
						aria-label="Approach Battle"
						value={compare}
						onChange={(e) => pick(e.target.value)}
					>
						<option value="">Approach Battle · Compare</option>
						{options.map(([label], i) => (
							<option key={label + String(i)} value={i}>
								{label}
							</option>
						))}
					</select>
				)}
				<button type="button" onClick={() => go("Quiz Lab")}>
					Quiz Lab
				</button>
			</div>
			<div className="editor">
				<Suspense fallback={<pre>{r.code}</pre>}>
					<Code
						language={r.language}
						code={r.code}
						other={compare ? options[+compare]?.[1] : undefined}
					/>
				</Suspense>
			</div>
			<p>
				Local scan · {classify(r.code).join(", ") || "No recognized patterns"}.
				Pattern matches can be incomplete.
			</p>
			{risks(r.code).map((v) => (
				<p key={v}>Potential risk · {v}</p>
			))}
			<details>
				<summary>Line guide · rule-based hints</summary>
				{r.code.split("\n").map(
					(s, i) =>
						explain(s) && (
							<p key={i + 1}>
								{i + 1} · <code>{s}</code>
								<br />
								{explain(s)}
							</p>
						),
				)}
			</details>
			<p>{message}</p>
			{cached ? (
				<>
					<h2>Model review · unverified</h2>
					<pre>
						{[
							cached.explanation,
							cached.complexity,
							cached.tradeoffs,
							cached.walkthrough,
						].join("\n\n")}
					</pre>
				</>
			) : (
				<button
					type="button"
					className="primary"
					disabled={busy}
					onClick={async () => {
						if (
							!confirm(
								"Finished practice or contest? Send only this title, language and code to your configured Ollama instance for review?",
							)
						)
							return;
						lock(true);
						try {
							const review = await coach(
								r.title,
								r.language,
								r.code,
								"Review this solution",
							);
							update({ review: JSON.stringify(review) });
							set("");
						} catch (e) {
							set(String(e));
						} finally {
							lock(false);
						}
					}}
				>
					{busy ? "Reviewing…" : "Review with Ollama"}
				</button>
			)}
		</>
	);
}
