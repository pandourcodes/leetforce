export default {
	testMatch: "**/*.pw.ts",
	use: { channel: "msedge", baseURL: "http://localhost:5198" },
	webServer: {
		command: "npm.cmd run dev -- --strictPort --port 5198 --bypass-lock",
		url: "http://localhost:5198",
		reuseExistingServer: true,
	},
};
