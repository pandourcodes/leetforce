# Architecture

## Local boundary

The npm workspace uses React and TypeScript in apps/dashboard. Vite serves the app and a loopback Node middleware in vite.config.js. Only same-origin localhost JSON POST requests are accepted by /coach-api. This is a single-user development setup. There is no account authentication or tenant boundary. Never bind it to a public interface.

apps/extension is a Manifest V3 launcher. Its links carry #sync, #import or a validated #lc/slug/id fragment. Optional LeetCode host permission enables a tab URL listener for submission result links. These select a screen without sending private data or initiating a sync. The result inbox uses chrome.storage.local. The dashboard never reads extension storage directly.

## Records

packages/data owns Zod validation, Dexie schema version 1, demo generation and the Codeforces adapter. Demo and personal IndexedDB databases are separate. Submissions are versions, grouped by platform and problem identifier or normalized title. Each contains metadata, code, notes and optional serialized analysis. Attempts reference submission IDs. Charts, milestones and comparison metrics are derived in memory. Storage is limited by browser quota. Large libraries will need incremental indexes and pagination.

Platform sync uses 100-record pages and a delay above two seconds. Page transactions merge stable IDs, retaining notes, favorites and previous source if absent. Credentials stay server-side. Manual sync and opt-in polling contact Codeforces. Auto-sync stops paging after reaching a known ID and rechecks the latest page each minute. No LeetCode scraping or credential handling is present.

## Progress and comparison

packages/data/stats.ts computes metrics from accepted solutions and whitelists fields for stats sharing. Full backups retain legacy attempt records. The UI no longer uses them. Compare reads public Codeforces pages without requesting source and keeps results in component memory. Imported comparison files never enter the local library. Source viewing and version diffs use lazy-loaded Monaco. No model service runs.
