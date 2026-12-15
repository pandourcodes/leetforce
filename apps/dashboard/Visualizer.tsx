import { useState, useEffect } from "react";
import { trace, modes } from "../../packages/traces";
export function Visualizer({ initial }: { initial: string }) {
	const [mode, set] = useState(modes.find((m) => m === initial) || modes[0]),
		[text, input] = useState("1, 3, 5, 7, 9, 12, 18, 21, 26"),
		[target, find] = useState(7),
		[i, seek] = useState(0),
		[playing, play] = useState(false),
		[speed, rate] = useState(1);
	const values = text.trim()
		? text
				.trim()
				.split(/[,\s]+/)
				.map(Number)
		: [];
	const frames = trace(mode, values, target),
		f = frames[i];
	const last = frames.length - 1;
	useEffect(() => {
		if (!playing) return;
		if (i >= last) {
			play(false);
			return;
		}
		const timer = setTimeout(() => seek(i + 1), 1200 / speed);
		return () => clearTimeout(timer);
	}, [playing, i, last, speed]);
	function move(n = 0) {
		play(false);
		seek(n);
	}
	return (
		<section className="card">
			<h2>Algorithm playground</h2>
			<p>Explore pseudocode templates. Your submission is never executed.</p>
			<div className="actions wrap">
				<select
					aria-label="Algorithm"
					value={mode}
					onChange={(e) => {
						set(modes[e.target.selectedIndex]);
						move();
					}}
				>
					{modes.map((m) => (
						<option key={m}>{m}</option>
					))}
				</select>
				<label>
					Values
					<input
						value={text}
						onChange={(e) => {
							move();
							input(e.target.value);
						}}
					/>
				</label>
				{(mode.includes("search") || mode === "Sliding window") && (
					<label>
						{mode === "Sliding window" ? "Window size" : "Target"}
						<input
							type="number"
							value={target}
							onChange={(e) => {
								move();
								find(e.target.valueAsNumber || 0);
							}}
						/>
					</label>
				)}
			</div>
			{!f ? (
				<p>
					Enter 1–24 integers between −10000 and 10000. Binary search requires
					sorted input. Window size must fit the array.
				</p>
			) : (
				<>
					<div
						className="actions wrap"
						style={{ justifyContent: "center", minHeight: 150 }}
					>
						{f.values.map((v, k) => (
							<div
								key={k + 1}
								style={{
									padding: 14,
									textAlign: "center",
									borderRadius: 8,
									background: f.active.includes(k) ? "#7141ed" : "var(--line)",
									color: f.active.includes(k) ? "white" : "inherit",
									transform: f.active.includes(k) ? "translateY(-8px)" : "none",
									transition: ".25s",
								}}
							>
								{v}
								<div style={{ fontSize: 10, marginTop: 6 }}>i={k}</div>
							</div>
						))}
					</div>
					<pre>
						{f.line}
						<br />
						{f.state}
					</pre>
					<p>{f.why}</p>
					<input
						aria-label="Progress"
						type="range"
						min="0"
						max={last}
						value={i}
						onChange={(e) => move(+e.target.value)}
					/>
					<div className="actions wrap">
						<button type="button" onClick={() => move()}>
							Restart
						</button>
						<button type="button" disabled={!i} onClick={() => move(i - 1)}>
							Previous
						</button>
						<button
							type="button"
							className="primary"
							onClick={() => {
								if (i === last) seek(0);
								play(!playing);
							}}
						>
							{playing ? "Pause" : "Play"}
						</button>
						<button
							type="button"
							disabled={i === last}
							onClick={() => move(i + 1)}
						>
							Next
						</button>
						{i + 1} / {last + 1}
						<select
							aria-label="Speed"
							value={speed}
							onChange={(e) => rate(+e.target.value)}
						>
							{[0.5, 1, 2, 4].map((n) => (
								<option key={n} value={n}>
									{n}×
								</option>
							))}
						</select>
					</div>
					{mode.includes("search") && (
						<p>
							Comparisons · Linear{" "}
							{trace("Linear search", values, target).length - 1} · Binary{" "}
							{trace("Binary search", values, target).length - 1 < 0
								? "requires sorted input"
								: trace("Binary search", values, target).length - 1}
						</p>
					)}
				</>
			)}
		</section>
	);
}
