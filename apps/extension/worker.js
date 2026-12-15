chrome.tabs.onUpdated.addListener((_id, change, tab) => {
	if (tab.incognito || !change.url) return;
	const match =
		/^https:\/\/leetcode\.com\/problems\/([a-z0-9-]+)\/submissions\/(\d+)(?:[/?#]|$)/.exec(
			change.url,
		);
	if (!match) return;
	const [, slug, id] = match;
	chrome.storage.local
		.set({ ["result-" + id]: { slug, id, time: Date.now() } })
		.catch(console.error);
});
