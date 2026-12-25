// Public aggregate data only. Never forward headers, cookies or uploaded history.
const cache = new Map();
const pending = new Map();
let next = 0;
export async function publicStats({ handle, part, year }) {
	if (
		typeof handle !== "string" ||
		!/^[-\w]{1,40}$/.test(handle) ||
		!["profile", "skill", "contest", "language", "calendar", "badges"].includes(
			part,
		)
	)
		throw Error("Invalid LeetCode profile request.");
	if (
		year !== undefined &&
		(part !== "calendar" ||
			!Number.isInteger(year) ||
			year < 2000 ||
			year > new Date().getUTCFullYear() + 1)
	)
		throw Error("Invalid calendar year.");
	const path =
		encodeURIComponent(handle) + "/" + part + (year ? "?year=" + year : "");
	const hit = cache.get(path);
	if (hit && hit.expiry > Date.now()) return hit.data;
	if (pending.has(path)) return pending.get(path);
	const turn = Math.max(Date.now(), next);
	if (turn - Date.now() > 10000)
		throw Error("Too many requests. Please wait a moment.");
	next = turn + 350;
	const task = (async () => {
		await new Promise((resolve) => setTimeout(resolve, turn - Date.now()));
		const r = await fetch("https://alfa-leetcode-api.onrender.com/" + path, {
			redirect: "error",
			signal: AbortSignal.timeout(18000),
		});
		if (!r.ok || !r.headers.get("content-type")?.includes("json"))
			throw Error(
				r.status === 429
					? "Public profile service is busy. Please retry later."
					: "Profile unavailable.",
			);
		const data = await r.json();
		if (!data || data.errors || data.error || data.errorMessage)
			throw Error("Profile unavailable.");
		if (cache.size >= 160) cache.delete(cache.keys().next().value);
		cache.set(path, { expiry: Date.now() + 600000, data });
		return data;
	})();
	pending.set(path, task);
	try {
		return await task;
	} finally {
		pending.delete(path);
	}
}
