export function Peak() {
	const point = (i: number, j: number) => {
		const x = i * 5 + j * 2;
		const hill = (p: number, w: number) => Math.exp(-(((x - p) / w) ** 2));
		const y =
			146 +
			j * 1.45 -
			(109 - j * 1.65) * hill(330 + j * 2, 48 + j * 0.75) -
			(45 - j * 0.5) * hill(213 - j * 2, 39 + j) -
			(63 - j * 0.5) * hill(466 + j, 38 + j) +
			Math.sin(i * 0.27 + j * 0.18) * 5;
		return x + "," + y;
	};
	const range = (n: number) => Array.from({ length: n }, (_, i) => i);
	return (
		<svg
			className="peak"
			viewBox="0 0 540 184"
			preserveAspectRatio="none"
			aria-hidden="true"
		>
			<title>Mountain</title>
			<defs>
				<linearGradient id="mesh">
					<stop stopColor="#825aff" stopOpacity="0" />
					<stop offset=".55" stopColor="#b08aff" />
					<stop offset="1" stopColor="#6351fa" />
				</linearGradient>
			</defs>
			{range(65).map((i) => (
				<circle
					key={i}
					cx={100 + ((i * 137) % 440)}
					cy={(i * i * 23) % 156}
					r={i % 4 === 0 ? 1.3 : 0.65}
					fill="#b69aff"
					opacity=".65"
				/>
			))}
			<g fill="none" strokeWidth=".8">
				{range(36).map((j) => (
					<polyline
						key={j}
						stroke="url(#mesh)"
						opacity={1 - j / 40}
						points={range(110)
							.map((i) => point(i, j))
							.join(" ")}
					/>
				))}
				{range(110).map((i) => (
					<polyline
						key={i}
						stroke="#9475ff"
						opacity={i / 230}
						points={range(36)
							.map((j) => point(i, j))
							.join(" ")}
					/>
				))}
			</g>
			<path stroke="#ede5ff" strokeWidth="2" d="M330 34V7" />
			<path fill="#af89ff" d="M331 7l22 6-22 7Z" />
			<circle cx="330" cy="33" r="3" fill="white" />
		</svg>
	);
}
