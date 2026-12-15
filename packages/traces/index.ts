export const modes = [
	"Binary search",
	"Linear search",
	"Bubble sort",
	"Two pointers",
	"Prefix sums",
	"Sliding window",
	"Stack",
	"Queue",
	"Set",
	"Hash map",
	"Dynamic programming",
] as const;
type Mode = (typeof modes)[number];
export type Frame = {
	values: number[];
	active: number[];
	state: string;
	line: string;
	why: string;
};
export function trace(mode: Mode, input: number[], target: number) {
	const frames: Frame[] = [];
	if (
		!input.length ||
		input.length > 24 ||
		[...input, target].some((v) => !Number.isInteger(v) || Math.abs(v) > 10000)
	)
		return frames;
	const a = [...input];
	const step = (active: number[], state: string, line: string, why: string) =>
		frames.push({ values: [...a], active, state, line, why });
	const done = (s: string, active: number[] = []) =>
		step(active, s, "return result", "Result · " + s);
	if (mode === "Binary search" || mode === "Linear search") {
		const binary = mode === "Binary search";
		if (binary && a.some((x, i) => i > 0 && x < a[i - 1])) return frames;
		let l = 0,
			h = a.length - 1;
		while (l <= h) {
			const m = binary ? Math.floor((l + h) / 2) : l;
			step(
				[m],
				"left = " + l + "   right = " + h + "   index = " + m,
				binary ? "mid = left + floor((right - left) / 2)" : "inspect a[index]",
				a[m] +
					" compared with " +
					target +
					(a[m] === target
						? " · Match!"
						: binary
							? a[m] < target
								? " · Discard left half including midpoint."
								: " · Discard right half including midpoint."
							: " · Continue to next element."),
			);
			if (a[m] === target) {
				done("index " + m, [m]);
				return frames;
			}
			if (binary && a[m] > target) h = m - 1;
			else l = m + 1;
		}
		done("not found");
	} else if (mode === "Bubble sort") {
		for (let end = a.length - 1; end > 0; end--)
			for (let i = 0; i < end; i++) {
				const swap = a[i] > a[i + 1];
				step(
					[i, i + 1],
					"i = " + i + "   end = " + end,
					"if a[i] > a[i+1]: swap",
					swap ? "Swap this inverted pair." : "Already in order.",
				);
				if (swap) [a[i], a[i + 1]] = [a[i + 1], a[i]];
			}
		done(a.join(", "));
	} else if (mode === "Two pointers") {
		for (let l = 0, h = a.length - 1; l < h; l++, h--) {
			step(
				[l, h],
				"left = " + l + "   right = " + h,
				"swap(a[left], a[right])",
				"Exchange the ends and move inward to reverse.",
			);
			[a[l], a[h]] = [a[h], a[l]];
		}
		done(a.join(", "));
	} else if (
		mode === "Prefix sums" ||
		mode === "Sliding window" ||
		mode === "Dynamic programming"
	) {
		const width = mode === "Sliding window" ? target : a.length;
		if (width < 1 || width > a.length) return frames;
		const out: number[] = [];
		let sum = 0;
		a.forEach((v, i) => {
			const dp = mode === "Dynamic programming";
			sum = dp ? Math.max(v, sum + v) : sum + v - (a[i - width] ?? 0);
			const start = Math.max(0, i - width + 1);
			if (mode !== "Sliding window" || i + 1 >= width) out.push(sum);
			step(
				dp ? [i] : a.slice(start, i + 1).map((_, k) => start + k),
				"i = " + i + "   sum = " + sum,
				dp
					? "bestEndingHere = max(x, bestEndingHere + x)"
					: mode === "Sliding window"
						? "sum += incoming - outgoing"
						: "sum += x",
				dp
					? "Best contiguous sum ending here. Extend the previous segment or restart."
					: "Running sum of highlighted values.",
			);
		});
		done(
			mode === "Dynamic programming"
				? String(Math.max(...out))
				: out.join(", "),
		);
	} else {
		const store = new Map<number, number>(),
			items: number[] = [];
		const bag = mode === "Set" || mode === "Hash map";
		a.forEach((x, i) => {
			store.set(x, (store.get(x) || 0) + 1);
			items.push(x);
			step(
				[i],
				bag
					? [...store]
							.map(([k, v]) => (mode === "Set" ? k : k + ": " + v))
							.join(", ")
					: items.join(", "),
				mode === "Set"
					? "seen.add(x)"
					: bag
						? "counts[x] += 1"
						: mode === "Queue"
							? "enqueue(x)"
							: "push(x)",
				bag
					? "Track distinct values" +
							(mode === "Set" ? "." : " and their counts.")
					: "Add the current value.",
			);
		});
		if (bag) done(frames.at(-1)?.state || "");
		else {
			const stack = mode === "Stack";
			const out: number[] = [];
			while (items.length) {
				const n = stack ? items.pop() : items.shift();
				if (n !== undefined) out.push(n);
				step(
					[stack ? items.length : out.length - 1],
					"remaining = [" + items.join(", ") + "]",
					stack ? "pop()" : "dequeue()",
					"Remove " + n + " from the " + (stack ? "back." : "front."),
				);
			}
			done(out.join(", "));
		}
	}
	return frames;
}
