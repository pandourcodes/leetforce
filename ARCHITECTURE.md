# CodeAmazing architecture

The React dashboard uses two screens. apps/dashboard/main.tsx owns navigation and form state. StatsPanel renders submission history. PublicProfile displays independently fetched LeetCode aggregates. No model, code execution, signed source request or cloud database is needed.

The local Vite plugin restricts requests to localhost JSON POSTs with matching origin and fixed provider endpoints. Codeforces public history uses stable submission IDs, timed pages and user.info and user.rating for profile statistics. LeetCode public aggregates come from Alfa LeetCode API, with an in-memory ten-minute cache, bounded request spacing and in-flight deduplication. Profile fields are validated separately. A partial provider failure leaves the available sections usable.

packages/data/stats.ts chooses the first accepted submission per platform and problem before calendar filtering. Records without platform IDs use a case-insensitive title key. Solve days count new solves. Acceptance uses judged attempts. First-try solves require the earliest observed submission to be accepted. Local date filters use browser time. Public LeetCode activity buckets are UTC submission counts and never substitute for first-solve records.

Profiles use public API responses only. The app does not read or modify prior local histories. The extension stores selected result links locally.
