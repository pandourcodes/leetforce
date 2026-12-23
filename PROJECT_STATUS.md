# Current release · problem tracker

Overview, My Solutions, Progress, Compare and Settings replace the original learning app. Learning tools, tutor, interview practice and the model backend have been retired. Reports now live in Progress. Profile comparison uses public Codeforces history or user-shared metadata files. Direct LeetCode lookup remains unavailable. Signed sources and live comparisons need real account verification. See README for setup.

## Historical development log (superseded)

# Phase 1
Dashboard, isolated demo, local solution library, backup, restore and manual import implemented in apps/dashboard and packages/data. Run npm run dev, npm test, npm run build and npm run e2e. Edge persistence and mobile width passed.
## Phase 2
Codeforces adapter, local API middleware, settings sync and extension launcher. Signed sources unverified. LeetCode manual only. Opt-in minute polling now runs while the personal dashboard is open. LeetCode result links can be queued in Chrome with optional site access. No LeetCode account feed.
## Phase 3
Local pattern hints, Monaco comparison and optional structured Ollama review. No remote AI. Five unit tests passed. Live model untested.
## Phase 4
Typed traces and interactive playback for eleven templates, concept quiz bank with answer history. More modes and data structures remain.
## Phase 5
Evidence-linked pattern and risk summaries, React Flow map and roadmap based on tags, misses and goals. Evidence views sample matching rows.
## Phase 6
Selected-solution Ollama tutoring, interview prompts and self-review, rolling 7/30-day reports with export. No billing or premium gating.





## Phase 7 · local MVP verification

Run all phases from the root with npm.cmd run dev. Check with npm.cmd test, npm.cmd run lint, npm.cmd run build and npm.cmd run e2e. See README.md for optional setup.

| Phase | Main files | Checks passed |
| --- | --- | --- |
| 1 | main, Library, Overview, packages/data | Personal import, reload, mobile width, backup restore/export and deletion |
| 2 | Connections, platform, vite.config.js, apps/extension | Metadata merge, simulated offline retry and repeat sync, disconnect, manifest permission check |
| 3 | Review, Editor, packages/coach, local-model.js | Invalid responses rejected, Monaco editor and diff mounted |
| 4 | packages/traces, Quiz, Visualizer | All templates terminate on a fixture, binary precondition, negative sums, snapshots, quiz choices, answer flow |
| 5 | Profile, Graph | DNA opens, graph mounts and goal selection works |
| 6 | Practice, Reports | Interview checklist, tutor input, historical report navigation |
| 7 | tests, playwright.config.ts | Cross-origin POST rejected, 11 unit tests and 5 browser tests passed, strict TypeScript and production build passed |

Lint finished with CSS specificity warnings and template string suggestions. Vite warns about the lazy Monaco chunk and a dependency directive. Mobile checks cover the overview only. Chrome installation, signed API responses, live Codeforces networking and Ollama output have not been verified. No production hosting or cloud authentication is configured.

### Next work

Verify authorized source field names and pagination against a real account. Test the popup in Chrome and the optional model against a small completed solution. Expand question variety beyond one fixed question per supported topic, add missing visualizers and improve heuristic coverage. Add performance tests for large libraries, keyboard and accessibility checks, and broader mobile coverage. There is no full static program analysis, automatic contest detection, background sync, token accounting, persistent chat or advanced provider management yet.

