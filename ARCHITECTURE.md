# Architecture

## Local boundary

The npm workspace uses React and TypeScript in apps/dashboard. Vite serves the app and a loopback Node middleware in vite.config.js. Only same-origin localhost JSON POST requests are accepted by /coach-api. This is a single-user development setup. There is no account authentication or tenant boundary. Never bind it to a public interface.

apps/extension is a Manifest V3 launcher. Its links carry #sync, #import or a validated #lc/slug/id fragment. Optional LeetCode host permission enables a tab URL listener for submission result links. These select a screen without sending private data or initiating a sync. The result inbox uses chrome.storage.local. The dashboard never reads extension storage directly.

## Records

packages/data owns Zod validation, Dexie schema version 1, demo generation and the Codeforces adapter. Demo and personal IndexedDB databases are separate. Submissions are versions, grouped by platform and problem identifier or normalized title. Each contains metadata, code, notes and optional serialized analysis. Attempts reference submission IDs. Charts, roadmap and graph are derived in memory. Storage is limited by browser quota. Large libraries will need incremental indexes and pagination.

Platform sync uses 100-record pages and a delay above two seconds. Page transactions merge stable IDs, retaining notes, favorites and previous source if absent. Credentials stay server-side. Manual sync and opt-in polling contact Codeforces. Auto-sync stops paging after reaching a known ID and rechecks the latest page each minute. No LeetCode scraping or credential handling is present.

## Cost and safety

Regular expressions classify syntax locally and can produce false positives. Problem tags stay separate. packages/traces emits deterministic snapshots from bounded numeric arrays. No submitted or generated code is executed. Monaco and React Flow are lazy-loaded. The app uses CSS and local SVG charts, React state and Dexie subscriptions without another state or charting dependency.

packages/coach contains a static concept bank, line hints, response validation and in-flight SHA-256 request deduplication. local-model.js accepts bounded prompts, applies an in-memory per-process request ceiling and calls only the loopback Ollama endpoint. Responses are schema checked and rendered as text. Model text is untrusted. Matching stored reviews are reused by title, language and source. Future provider changes should version persisted results and add invalidation. There is no cloud fallback.

## Future work

A hosted version needs authentication, access control, secure per-user credential storage, durable quotas, explicit sync consent, conflict handling and deletion propagation. Keep local data available independently of any future entitlement service. Billing, cloud storage and hosted providers are intentionally absent.

