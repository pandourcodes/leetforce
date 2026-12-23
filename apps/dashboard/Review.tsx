import { lazy, Suspense, useState } from "react";
import type { Props } from "./main";
import { key, type Row } from "../../packages/data";
const Code = lazy(() => import("./Editor"));
export function Review({ r, update, rows }: Props & { r: Row }) {
	const [message, set] = useState(""),
		[compare, pick] = useState("");
	const options = [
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
						aria-label="Compare versions"
						value={compare}
						onChange={(e) => pick(e.target.value)}
					>
						<option value="">Compare versions · Compare</option>
						{options.map(([label], i) => (
							<option key={label + String(i)} value={i}>
								{label}
							</option>
						))}
					</select>
				)}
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
			<p>{message}</p>
		</>
	);
}
