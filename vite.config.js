import { defineConfig, loadEnv } from "vite";
import { generate } from "./local-model.js";
import react from "@vitejs/plugin-react";
import { createHash, randomBytes } from "node:crypto";
let next = 0;
async function history({ handle, from, sources }, env) {
	if (!/^[\w.-]{1,32}$/.test(handle) || !Number.isSafeInteger(from) || from < 1)
		throw Error("Invalid handle or offset");
	if (Date.now() < next)
		throw Error("Rate limit. Wait three seconds and retry.");
	next = Date.now() + 2100;
	const params = new URLSearchParams({ handle, from, count: "100" });
	if (sources) {
		if (!env.CF_KEY || !env.CF_SECRET)
			throw Error(
				"Source import needs CF_KEY and CF_SECRET in .env.local. Restart the local server after saving.",
			);
		params.set("apiKey", env.CF_KEY);
		params.set("time", String(Math.floor(Date.now() / 1000)));
		params.set("includeSources", "true");
		params.sort();
		const rand = randomBytes(3).toString("hex");
		params.set(
			"apiSig",
			rand +
				createHash("sha512")
					.update(rand + "/user.status?" + params + "#" + env.CF_SECRET)
					.digest("hex"),
		);
	}
	const response = await fetch(
		"https://codeforces.com/api/user.status?" + params,
		{ signal: AbortSignal.timeout(25000), redirect: "error" },
	);
	if (!response.headers.get("content-type")?.includes("json"))
		throw Error("Codeforces unavailable. Try later.");
	const data = await response.json();
	if (data.status !== "OK") {
		const reason = String(data.comment || "");
		if (/limit exceeded/i.test(reason))
			throw Error("Codeforces rate limit reached. Retry in a few seconds.");
		if (/signature|apiSig|apiKey|api key|authorization/i.test(reason))
			throw Error(
				"Codeforces rejected authentication. Verify both API values in .env.local and your computer clock.",
			);
		if (/source|own account/i.test(reason))
			throw Error(
				"Source access denied. Use the handle that owns the configured API key.",
			);
		throw Error(
			"Codeforces declined this request. Check handle, API settings and rate limits.",
		);
	}
	return data.result;
}
export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), "");
	function setup(server) {
		server.middlewares.use("/cf-ready", (_req, res) => {
			res.setHeader("Cache-Control", "no-store");
			res.setHeader("Content-Type", "application/json");
			res.end(
				JSON.stringify({
					ready: Boolean(env.CF_KEY?.trim() && env.CF_SECRET?.trim()),
				}),
			);
		});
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
					if (body.length > 300000) throw Error("Input too large");
				}
				const input = JSON.parse(body);
				const value =
					input.action === "coach"
						? await generate(input, env)
						: await history(input, env);
				res.end(JSON.stringify(value));
			} catch (e) {
				res.statusCode = 400;
				res.end(JSON.stringify({ error: e.message }));
			}
		});
	}
	return {
		plugins: [
			react(),
			{
				name: "local-coach",
				configureServer: setup,
				configurePreviewServer: setup,
			},
		],
		server: { host: "localhost", strictPort: true },
	};
});
