import { useState } from "react";
import { coach } from "../../packages/coach";
import { classify, type Row } from "../../packages/data";
const questions = [
	[
		"Explain your approach.",
		"State the input, expected output and main steps. Trace a small example.",
	],
	[
		"What are the time and space bounds?",
		"Define n. Count iterations, nested work, allocated structures and call frames.",
	],
	[
		"How else could you solve it?",
		"Describe a baseline and compare runtime and memory.",
	],
	[
		"Which edge cases matter?",
		"Try the smallest allowed input, duplicates and the largest valid values.",
	],
	[
		"Why does your solution work?",
		"State an invariant, justify initialization and preservation, then explain termination.",
	],
	[
		"Which data structure would you replace?",
		"Compare lookup, insertion and memory costs and whether order matters.",
	],
];
export function Practice({ r, interview }: { r: Row; interview: boolean }) {
	const [index, choose] = useState(0),
		[draft, set] = useState(""),
		[history, log] = useState<string[]>([]),
		[level, change] = useState("Beginner"),
		[busy, lock] = useState(false),
		[hint, reveal] = useState(false),
		[error, report] = useState("");
	const [question, rubric] = questions[index];
	async function submit() {
		if (
			!confirm(
				"Finished practice or contest? Send the selected solution, title, language, your text and recent chat context to configured Ollama?",
			)
		)
			return;
		lock(true);
		report("");
		try {
			const q =
				level +
				" · " +
				(interview
					? "Evaluate reasoning, correctness and clarity for " + question
					: "Answer as a tutor.") +
				"\n" +
				history.slice(-2).join("\n").slice(-360) +
				"\n" +
				draft;
			const result = await coach(r.title, r.language, r.code, q);
			log([
				...history,
				"You · " + draft,
				"Coach · " +
					[
						result.explanation,
						result.complexity,
						result.tradeoffs,
						result.walkthrough,
					].join("\n"),
			]);
			set("");
		} catch (e) {
			report(String(e));
		} finally {
			lock(false);
		}
	}
	return (
		<>
			<p>
				{r.title} · {classify(r.code).join(", ") || "No detected patterns"}
			</p>
			<details>
				<summary>Read submission</summary>
				<pre>{r.code || "Source unavailable"}</pre>
			</details>
			<div className="actions wrap">
				<select
					aria-label="Explanation level"
					value={level}
					onChange={(e) => change(e.target.value)}
				>
					{["Beginner", "Intermediate", "Advanced"].map((v) => (
						<option key={v}>{v}</option>
					))}
				</select>
				{interview && (
					<select
						aria-label="Interview question"
						disabled={busy}
						value={index}
						onChange={(e) => {
							choose(+e.target.value);
							reveal(false);
							log([]);
							set("");
						}}
					>
						{questions.map(([q], i) => (
							<option key={q} value={i}>
								{q}
							</option>
						))}
					</select>
				)}
			</div>
			{interview && <h2>{question}</h2>}
			{history.map((entry, i) => (
				<pre key={i + 1}>{entry}</pre>
			))}
			<textarea
				rows={5}
				maxLength={900}
				disabled={busy}
				placeholder={
					interview ? "Explain your reasoning…" : "Ask about this solution…"
				}
				value={draft}
				onChange={(e) => set(e.target.value)}
			/>
			<div className="actions wrap">
				<button
					type="button"
					className="primary"
					disabled={busy || !draft.trim() || !r.code}
					onClick={submit}
				>
					{busy
						? "Thinking…"
						: interview
							? "Get Ollama feedback"
							: "Ask Ollama"}
				</button>
				{interview && (
					<button type="button" onClick={() => reveal(true)}>
						Self-review checklist
					</button>
				)}
			</div>
			{hint && <p>{rubric}</p>}
			<p>
				{error ||
					"Optional local model required for chat. Responses may be wrong. Chat clears when you leave."}
			</p>
		</>
	);
}
