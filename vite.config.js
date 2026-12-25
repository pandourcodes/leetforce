import { publicStats } from "./leetcode.js";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
let next = 0;
async function lookup({ handle, from, method = "user.status" }) {
	if (
		typeof handle !== "string" ||
		!/^[-\w.]{1,32}$/.test(handle) ||
		!["user.status", "user.info", "user.rating"].includes(method)
	)
		throw Error("Enter a valid Codeforces handle.");
	const params = new URLSearchParams();
	params.set(method === "user.info" ? "handles" : "handle", handle);
	if (method === "user.status") {
		if (!Number.isSafeInteger(from) || from < 1)
			throw Error("Invalid submission offset.");
		params.set("from", String(from));
		params.set("count", "500");
	}
	const turn = Math.max(next, Date.now());
	if (turn - Date.now() > 12000)
		throw Error("Busy. Try again in a few seconds.");
	next = turn + 2150;
	await new Promise((resolve) => setTimeout(resolve, turn - Date.now()));
	const response = await fetch(
		"https://codeforces.com/api/" + method + "?" + params,
		{ signal: AbortSignal.timeout(30000), redirect: "error" },
	);
	if (!response.headers.get("content-type")?.includes("json"))
		throw Error("Codeforces is unavailable. Try again later.");
	const data = await response.json();
	if (data.status !== "OK")
		throw Error(
			/limit/i.test(data.comment)
				? "Codeforces rate limit reached. Try again shortly."
				: "Codeforces could not load this handle. Check the spelling and try again.",
		);
	return data.result;
}
function setup(server) {
	server.middlewares.use("/coach-api", async (req, res) => {
		res.setHeader("Content-Type", "application/json");
		if (
			req.method !== "POST" ||
			!/^localhost:\d+$/.test(req.headers.host) ||
			req.headers.origin !== "http://" + req.headers.host ||
			req.headers["content-type"] !== "application/json"
		) {
			res.statusCode = 403;
			res.end("{}");
			return;
		}
		try {
			let body = "";
			for await (const chunk of req) {
				body += chunk;
				if (body.length > 2048) throw Error("Invalid request");
			}
			const input = JSON.parse(body);
			res.end(
				JSON.stringify(
					input.method === "leetcode"
						? await publicStats(input)
						: await lookup(input),
				),
			);
		} catch (e) {
			res.statusCode = 400;
			res.end(JSON.stringify({ error: e.message }));
		}
	});
}
export default defineConfig({
	plugins: [
		react(),
		{
			name: "public-history",
			configureServer: setup,
			configurePreviewServer: setup,
		},
	],
	server: { host: "localhost", strictPort: true },
});
