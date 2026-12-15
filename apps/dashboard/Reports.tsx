import { useState } from "react";
import { classify, day, key, risks, tally } from "../../packages/data";
import type { Props } from "./main";
export function Reports({ rows, attempts, db }: Props) {
	const [length, set] = useState(7),
		[offset, page] = useState(0);
	const end = new Date();
	end.setHours(0, 0, 0, 0);
	end.setDate(end.getDate() + 1 - offset * length);
	const start = new Date(end);
	start.setDate(start.getDate() - length);
	const during = (v: { date: string }) =>
		new Date(v.date) >= start && new Date(v.date) < end;
	const list = rows.filter(during),
		answers = attempts.filter(during);
	const concepts = list.flatMap((v) => classify(v.code));
	const prior = new Set(
		rows
			.filter((v) => new Date(v.date) < start)
			.flatMap((v) => classify(v.code)),
	);
	const summary = (a: string[]) =>
		tally(a)
			.map(([v, n]) => v + " × " + n)
			.join("\n") || "None";
	const text = [
		db.name + " · " + day(start) + " to " + day(new Date(+end - 1)),
		new Set(list.filter((v) => v.verdict === "Accepted").map(key)).size +
			" unique accepted problems · " +
			list.length +
			" submissions",
		answers.filter((a) => a.correct).length +
			" correct out of " +
			answers.length +
			" quiz answers",
		"Detected patterns\n" + summary(concepts),
		"First recorded patterns\n" +
			([...new Set(concepts)].filter((v) => !prior.has(v)).join(", ") ||
				"None"),
		"Potential risks\n" + summary(list.flatMap((v) => risks(v.code))),
		"Review missed topics\n" +
			summary(answers.filter((a) => !a.correct).map((a) => a.topic)),
	].join("\n\n");
	return (
		<section className="card">
			<h2>Coding report</h2>
			<div className="actions wrap">
				<select
					aria-label="Interval"
					value={length}
					onChange={(e) => {
						set(+e.target.value);
						page(0);
					}}
				>
					<option value={7}>Weekly · 7 days</option>
					<option value={30}>Monthly · 30 days</option>
				</select>
				<button type="button" onClick={() => page(offset + 1)}>
					Earlier
				</button>
				<button
					type="button"
					disabled={!offset}
					onClick={() => page(offset - 1)}
				>
					Later
				</button>
				<a
					href={"data:text/plain;charset=utf-8," + encodeURIComponent(text)}
					download={"report-" + day(start) + ".txt"}
				>
					Export report
				</a>
			</div>
			<pre>{text}</pre>
		</section>
	);
}
