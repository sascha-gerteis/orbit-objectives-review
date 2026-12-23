# ORBIT 14 — research-led review package

Prepared 22 December 2026, Asia/Bangkok. This package updates the existing website and four fictional demonstration applications. The original `ORBIT_13_Website.zip` remains the rollback baseline. The five public Netlify sites were inspected before editing and have **not** been redeployed by this package.

## Open the complete review

Install Node.js 22 or later. Extract the entire package and keep its folders together. In the extracted `orbit` directory:

```sh
node server14.mjs
```

Open the printed local URL, normally `http://127.0.0.1:8765/`. On Windows, `START_ORBIT_PREVIEW.cmd` starts the same service when Node is available. Keep the terminal open. Use `node server14.mjs --port 8766 --no-open` if you need another port.

This starts a shared **fictional demonstration**, with server-persisted records. Another browser on the same computer can join the same service and workspace code from the save-status panel. Another physical device requires a reachable HTTPS service; localhost refers to that device itself. See the technical handoff for hosting requirements.

The older `node preview.mjs` or `python3 preview.py` starts a static, browser-local preview only. That fallback does not provide cross-browser or cross-device shared records. Opening application HTML directly from disk is unsupported.

| Experience | Local path |
|---|---|
| Website | `/` |
| Hospitality management | `/owner/#/group/home` |
| Hospitality employee | `/team/#/azure/staff?staff=person-0602&tab=today` |
| Aquaverse management | `/aquaverse/management.html#Today` |
| Aquaverse employee | `/aquaverse/team.html#Today` |
| Current review guide | `/docs/release14/REVIEW_GUIDE.html` |

## What changed

- Direct, compact department directories and named people/reporting relationships.
- Department Overview, Team, Tasks, Schedule and Records with the existing specialist tools retained.
- A derived Aquaverse worklist for assignments, incident response, patrols and purchase decisions, with source identifiers and consistent counts.
- Employee tools shown before department reporting content.
- Two clearly labelled playable recording examples, timestamped observations and linked response workflows.
- Hotel report source drillthrough that retains period/property, reproduces occupancy and reconciles close totals to posted ledger rows.
- A shared fictional service, revision checks, durable pending drafts, visible conflict/recovery states and shared evidence files.
- Focused mobile navigation fixes, release labels, website copy and current documentation.

## Read the evidence

- [Research, audit and release report](docs/release14/RELEASE_REPORT.md): findings, delivered changes and the brief's 14-deliverable map.
- [Current screenshot evidence](docs/release14/SCREEN_EVIDENCE.html): actual Release 14 task, report and recording-case captures.
- [Review guide](docs/release14/REVIEW_GUIDE.html): practical owner and employee journeys.
- [Product and operations plan](docs/release14/PRODUCT_AND_OPERATIONS.md): business requirements, research, workflow contracts and production priorities.
- [Verification ledger](docs/release14/VERIFICATION.md): exact checks, observed outcomes and unverified gates.
- [Technical handoff](docs/release14/TECHNICAL_HANDOFF.md): configuration, storage, APIs, recovery, hosting and limitations.
- `docs/release14/RESEARCH_ENTERPRISE.md` and `RESEARCH_OPERATIONS.md`: original-source evidence, its limits and design hypotheses.
- `docs/release14/SOURCE_AUDIT.md`, `HOSPITALITY_AUDIT.md`, `HOSPITALITY_CHANGES.md`, `REPORTING_CHANGES.md`: source inventory and bounded changes.
- `verification/release14/`: executable regression receipts and recorded browser observations.

## Release scope

This is a review candidate, not production acceptance. Role selectors preview fictional responsibilities; they do not authenticate staff. Production identity and server-enforced business/property access require implementation. Real rosters/SOPs, accounting/PMS/POS/ad/CRM/HR integrations, actual cameras, automatic report delivery, monitoring and production recovery require business validation, development where missing, configuration and testing. Human usability, complete Thai localisation and full accessibility acceptance have not been established.

Financial fixtures retain their labelled historical close dates. The demo operating day is 21 December 2026, 10:30 Bangkok. A successful screen refresh is not a new business-source import. Existing Release 13 films and older screenshots are labelled reference material.

Do not put real company records or credentials in the fictional review service. Its single-process JSON store and snapshot bridge deliberately make its limited demonstration scope visible.
