# ORBIT 14 review candidate — baseline and release gates

Prepared 22 December 2026, Asia/Bangkok. The unchanged ORBIT_13_Website.zip is the baseline. Five deployed Release 13 applications were inspected in the browser before changes. The approved hospitality task interaction is retained.

## Observed baseline
- All five deployed applications load Release 13 (one initial hotel navigation timed out, then completed).
- Hospitality: unified outstanding work list with 2,229 fixture records; named assignees, search, filters and task detail/review flows exist.
- Aquaverse: main navigation hides the department directory behind Operations > All departments. Existing employee marketing tools first show a department reporting overview.
- Hotel camera landing: 38 proposed camera positions with no source; park Camera readiness: six placeholders. No playable example is reachable on those landing views.
- Website explicitly says separately hosted addresses keep separate browser-local state. Source confirms hotel localStorage, Aquaverse IndexedDB plus separate registers and financial storage.
- Existing hotel stock/AI illustrative camera players and task/incident handlers are present underneath newer renderer overrides.
- Public role selectors are fictional previews, not authentication. No operational connector becomes live from this update.

## Required regression evidence before final release
1. Every included department is directly findable; directory, profile, organisation and work counts use the same identity.
2. Existing hospitality assign/start/checklist/submit/review works, with evidence retained.
3. Aquaverse searchable work index includes relevant source obligations without duplicate linked tasks.
4. Owner-to-employee updates and uploaded evidence survive refresh and an independent client through the same server session.
5. Stale saves visibly fail, retain local work, and provide recovery; no silent overwrite.
6. Sample recordings play and seek and retain recording identity/time on related incidents; live connection status stays separate.
7. Financial totals, scope, period and drillthrough reconcile. Forecasts remain assumptions.
8. Thai/English, keyboard focus and narrow layouts are checked on critical journeys.
9. Website, release labels, source packages and documentation agree. Existing Netlify deployments remain Release 13 until separately deployed and checked.
10. Production requires approved roster/SOPs, authenticated users, server-enforced business/property permissions, connectors, reconciliation, backup and recovery verification. A shared fictional demo is not production validation.

Status at creation: checks pending. See the final verification ledger for actual results, failures and unverified gates.
