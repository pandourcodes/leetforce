# CodeAmazing

Don’t just solve. Understand.

A local coding journal and practice coach. No subscription, hosted database, cloud AI key or payment details are needed. Use completed practice problems and finished contests only.

## Start on Windows

Tested with Node.js 24 and npm 11 in PowerShell. On a fresh checkout run

```powershell
Set-Location D:\CodeAmazing
npm.cmd ci
npm.cmd run dev
```

Open [the dashboard](http://localhost:5173) in a normal browser window. Keep the terminal running. Press Ctrl+C there to stop the server. Subsequent starts need only the dev command. Use the same browser profile and origin each time. A different hostname or port opens different browser storage.

1. Explore the labeled sample workspace. Eight problems have multiple simulated submission versions.
2. Choose **Use my workspace** for an empty personal library. **Import solution** always saves to your personal workspace.
3. Paste your own code, set the correct verdict and date, and save. Open a submission to add notes or a favorite. Saving another solution under the same manual platform and title creates another version.
4. Use **Analysis** for local code hints, **Visualizer** for algorithm templates and **Quiz Lab** for concept practice. Ctrl+K searches submissions.
5. Use **Settings → Export JSON** regularly. Treat backups as private plain text. Restore merges CodeAmazing records, replacing matching IDs. Deletion removes the personal database on this origin. Copies on disk, the demo and server configuration remain separate.

## Optional platform imports

Use Settings in the personal workspace. Enter your own Codeforces handle and click Enable auto-sync. It checks now and every minute while the personal dashboard is running, including outside Settings. Browser sleep and background throttling may delay checks. Stop auto-sync or disconnect to stop polling. Sync history performs a full one-time refresh. This contacts [user.status](https://codeforces.com/apiHelp/methods#user.status) via local Node middleware. History includes failed submissions. Cancel retains completed pages. Retry from the beginning to merge updates. Source is optional. Attach code manually if inaccessible.

For your own signed request only, create or open .env.local, fill CF_KEY and CF_SECRET using your Codeforces API credentials, restart and select the source option. Never put secrets in the UI, repository, backups or VITE_ variables. See [API authentication](https://codeforces.com/apiHelp). Disconnect clears the remembered handle and status. Remove credentials from .env.local separately and restart. Signed retrieval and response fields require real-account verification.

[LeetCode terms](https://leetcode.com/terms/) prohibit scraping. Paste your solution and metadata manually or restore a CodeAmazing backup. The optional extension can collect result links when you enable LeetCode access. It saves only matching URL slugs, submission IDs and observation times locally, without cookies or page content. Old and shared links can appear. Open a queued item to confirm ownership, fill in code and verify metadata. Disable in the popup to clear its queue. In Chrome open chrome://extensions, enable developer mode, choose Load unpacked and select apps/extension. Its popup opens the local dashboard or a specific import screen. The dashboard must be running on port 5173.

## Optional local model

The core app works without a model. For conversational coaching, interview feedback or generative reviews, run your own local Ollama instance on 127.0.0.1 port 11434 with a locally installed model that supports structured output. Set OLLAMA_MODEL in .env to its exact installed name. Use local models only and turn off cloud access in your model service. Restart the app. LOCAL_REQUEST_LIMIT defaults to 20 calls per server process. No external paid provider is configured. Model downloads, memory use and power use depend on your machine.

Approve each generation in the app. Only the selected solution and relevant prompt context go to the configured instance. Reviews can be inaccurate. Inspect proposed changes before using them. CodeAmazing does not run code or validate answers on judge platforms.

## Verification

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run e2e
```

Build runs strict TypeScript checks before Vite. Playwright uses installed Microsoft Edge with an isolated temporary profile and a separate local server on port 5198. For a local build preview run npx.cmd vite preview. Static hosting alone lacks the Node routes. Do not expose this development server to the internet.

See [project status](PROJECT_STATUS.md) for limitations and [architecture](ARCHITECTURE.md) for component responsibilities.


