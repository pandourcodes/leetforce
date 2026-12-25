const permission = { origins: ["https://leetcode.com/*"] };
const button = document.querySelector("button");
const inbox = document.querySelector("section");
async function refresh() {
	const active = await chrome.permissions.contains(permission);
	button.textContent = active
		? "Disable and clear links"
		: "Enable result links";
	button.onclick = async () => {
		if (active) {
			await chrome.permissions.remove(permission);
			await chrome.storage.local.clear();
		} else await chrome.permissions.request(permission);
		await refresh();
	};
	inbox.replaceChildren();
	if (!active) return;
	const items = Object.values(await chrome.storage.local.get(null)).sort(
		(a, b) => b.time - a.time,
	);
	if (!items.length) inbox.textContent = "Waiting for a result link…";
	for (const { slug, id } of items) {
		const a = document.createElement("a");
		a.href =
			"https://leetcode.com/problems/" +
			encodeURIComponent(slug) +
			"/submissions/" +
			encodeURIComponent(id) +
			"/";
		a.target = "_blank";
		a.textContent = "Review " + slug + " #" + id;
		const dismiss = document.createElement("button");
		dismiss.textContent = "Dismiss";
		dismiss.onclick = async () => {
			await chrome.storage.local.remove("result-" + id);
			await refresh();
		};
		inbox.append(a, dismiss);
	}
}
refresh().catch((e) => {
	inbox.textContent = String(e);
});
