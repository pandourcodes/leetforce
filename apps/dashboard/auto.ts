import { useEffect, useState } from "react";
import { personal } from "../../packages/data";
import { adapt, merge, request } from "../../packages/data/platform";

export function useAuto(enabled: boolean) {
	const [config, set] = useState(localStorage.cfAuto || "");
	const [status, report] = useState("");
	function configure(handle: string, sources = false) {
		if (handle) localStorage.cfAuto = JSON.stringify({ handle, sources });
		else localStorage.removeItem("cfAuto");
		set(localStorage.cfAuto || "");
		report("");
	}
	useEffect(() => {
		function storage() {
			set(localStorage.cfAuto || "");
		}
		window.addEventListener("storage", storage);
		return () => window.removeEventListener("storage", storage);
	}, []);
	useEffect(() => {
		if (!config || !enabled) return;
		const { handle, sources } = JSON.parse(config);
		const controller = new AbortController();
		const { signal } = controller;
		let timer: number;
		async function tick() {
			try {
				await navigator.locks.request(
					"codeamazing-sync",
					{ ifAvailable: true },
					async (lock) => {
						if (!lock || signal.aborted) return;
						report("Checking " + handle + "…");
						let added = 0;
						const publicOnly =
							sources &&
							!(await (await fetch("/cf-ready", { signal })).json()).ready;
						for (let from = 1; ; from += 100) {
							const page: unknown[] = await request(
								{ handle, sources: sources && !publicOnly, from },
								signal,
							);
							const rows = page.map(adapt);
							signal.throwIfAborted();
							const known = await personal.transaction(
								"rw",
								personal.rows,
								async () => {
									const old = await personal.rows.bulkGet(
										rows.map((r) => r.id),
									);
									signal.throwIfAborted();
									const changes = rows
										.map((r, i) => merge(old[i], r))
										.filter(
											(r, i) => JSON.stringify(r) !== JSON.stringify(old[i]),
										);
									if (changes.length) await personal.rows.bulkPut(changes);
									added += old.filter((v) => !v).length;
									return old.some(Boolean);
								},
							);
							if (page.length < 100 || known) break;
							await new Promise((resolve) => setTimeout(resolve, 2400));
							signal.throwIfAborted();
						}
						report(
							handle +
								" · " +
								added +
								" new · " +
								(publicOnly
									? "Source credentials missing, public history only · "
									: "") +
								"checked " +
								new Date().toLocaleTimeString(),
						);
					},
				);
			} catch (e) {
				if (!signal.aborted) report(String(e) + " · Retrying in a minute");
			} finally {
				if (!signal.aborted) timer = window.setTimeout(tick, 60000);
			}
		}
		void tick();
		return () => {
			controller.abort();
			clearTimeout(timer);
		};
	}, [config, enabled]);
	return {
		configure,
		sources: config ? Boolean(JSON.parse(config).sources) : false,
		status,
		handle: config ? (JSON.parse(config).handle as string) : "",
	};
}
