# ORBIT 14 — Research, audit and release report

**Prepared:** 22 December 2026, Asia/Bangkok  
**Status:** Tested review candidate. The production programme and public deployment remain incomplete.  
**Package:** `ORBIT_14_Review_Package.zip`

## 1. What this delivery establishes

The attached master brief has been used to research the product direction, inspect the existing source and five public applications, make bounded changes to the four dashboard applications and website, and exercise complete fictional work journeys. The original `ORBIT_13_Website.zip` remains an untouched rollback baseline.

This delivery makes departments and individual responsibility easier to reach, preserves the existing hospitality task experience, aligns selected work counts, exposes playable recording examples, improves reporting evidence, and adds a shared fictional-workspace service. The package contains all four applications, the website, source/assets, research, operational contracts, user and technical documentation, test receipts and current screenshots.

The five existing public URLs remain the inspected Release 13 baseline. The Release 14 changes are in the supplied source package and local review environment. A local review, an API test and a production deployment are different outcomes. No production identity, live business connector, scheduled reporting service or actual site camera connection has been established.

## 2. Research conclusions and resulting decisions

### Organise the system around business records and actions

Palantir's [Action types documentation](https://www.palantir.com/docs/foundry/action-types/overview) describes validated changes to objects and links that can be used across applications. The useful ORBIT principle is that a task, employee, room, attraction, campaign or purchase should have a stable identity and one authoritative saved state. Owner and employee screens should provide different views and allowed actions over that record.

The review candidate adds shared fictional state and reuses source work selectors. Production still requires canonical relational records, authenticated actors, server-enforced permissions, idempotent actions and durable event/evidence storage. The demonstration snapshot bridge is a migration aid, not the completed production model.

### Choose the interface for the work

SAP's [Fiori design guidance](https://learning.sap.com/courses/ui-development-with-sap-fiori/working-with-sap-fiori-design-guidelines_ab11c169-54de-4f51-87b9-f61c8a5198be) distinguishes overview, worklist and object-detail purposes. Microsoft's [workspace pattern](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/user-interface/workspace-form-pattern) places current workload and common actions in an activity-focused workspace.

ORBIT therefore uses a compact directory for comparing departments, an actionable list for processing obligations, and a source record for investigation. Employees retain Today, My Tools, Schedule and My Team. Specialist tools remain contextual: a housekeeping room board, an engineering asset record and a marketing creative brief should not become identical dashboards merely because they belong to departments.

The approved hotel task flow was retained. Discoverability and surrounding navigation changed without replacing checklist, evidence, submission and review semantics.

### Make every important number explainable

Microsoft's [drillthrough](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-drillthrough) and [lineage](https://learn.microsoft.com/en-us/power-bi/collaborate-share/service-data-lineage) documentation support carrying scope into detail and exposing source relationships. ORBIT's reporting contract is: definition, business/property, period, currency, included states, source rows, freshness, completeness and reconciliation.

The hotel headline/source work now preserves the selected period, exposes closes and ledger rows, and separates historical financial periods from the current work snapshot. This is a bounded reporting improvement. It does not establish complete provenance for every specialist report or a live accounting connection.

### Observe actual work before claiming automation value

The [Process Mining Manifesto](https://www.tf-pm.org/upload/1580737614108.pdf) explains how recorded events can support analysis of actual processes. For ORBIT, case IDs, activities, actors and timestamps need consistent meanings before waiting time or bottlenecks are interpreted. Missing event boundaries remain unknown, rather than becoming zero-duration work.

The research includes operational product documentation and empirical management literature, with limits recorded in the source registers. None proves that this ORBIT build saves a particular percentage of time or can eliminate a particular number of managers. Measure duplicated entry, reporting preparation, chasing, handover delay, rework, errors and outcomes during a real pilot. Preserve accountable operational decisions and necessary independent verification.

### Keep comprehensive access understandable

The product follows three levels: understand the business; investigate the department, person or process; verify the underlying record and evidence. Complete legitimate oversight means that supporting information is reachable with appropriate permissions. It does not require displaying every field on the first screen.

[WCAG 2.2](https://www.w3.org/TR/WCAG22/) provides the accessibility reference. Narrow-layout checks passed for named pages, but full conformance, complete keyboard journeys, screen-reader use and physical-device coverage have not been established.

Full evidence-to-decision matrices, research limits and original source URLs are in `docs/release14/RESEARCH_ENTERPRISE.md`, `RESEARCH_OPERATIONS.md` and `PRODUCT_AND_OPERATIONS.md`.

## 3. What the baseline audit found

The source archive and these public applications were inspected:

- https://orbit-tech.netlify.app/
- https://orbit-hospitality.netlify.app/
- https://orbit-hospitality-team.netlify.app/
- https://orbit-aquaverse-demo.netlify.app/
- https://orbit-aquaverse-team.netlify.app/

The important findings were practical:

| Finding | Consequence | Release 14 response |
|---|---|---|
| Aquaverse departments were inside another operating area | Owners had to discover the route before comparing departments | Direct department entry and compact comparison directory |
| Organisation views emphasised positions and collapsed structure | Named employees and their work were harder to inspect | Person-first reporting relationships, searchable list and contextual profile links |
| Some report counts used a narrower legacy task collection | A report could disagree with the worklist | Reuse canonical work selectors for the changed reporting/profile/department views |
| Camera readiness views obscured existing examples | A user could see proposed positions but no playable demonstration | Dedicated illustrative recording gallery, separate from actual-position readiness |
| Browser-local records were distributed across several stores | Separate addresses or devices could appear to represent the same business while holding different changes | Optional shared fictional service, explicit local/shared state and recovery controls |
| Employee tools were buried behind reporting | Staff could inspect metrics before finding how to do their work | Tools-first role entry and saved outputs in the employee workspace |
| Layered renderers could intercept newer actions | A visible control could fail despite its module being present | Actual wrapper integration checks and a corrected recording action dispatch |
| Broad completion wording ignored separate obligations | A person could appear finished while an operational ticket remained open | Daily-assignment counts and operational-work counts explicitly separated |

The seeded hotel comparison illustrated the count problem: the canonical group worklist contained 2,229 open obligations while a legacy report counted 1,099 task records. These are fictional baseline collections, not measured staff workload. Counts must share a defined scope and obligation model before comparison is meaningful.

## 4. Business-specific operating design

The shared platform should hold people, responsibilities, locations, assets, cases, tasks, approvals, evidence, transactions and source references. Business configuration determines what they mean and which actions are allowed.

| Area | Hospitality | Aquaverse |
|---|---|---|
| Operating unit | Property, room, reservation and service case | Park, attraction, zone, inspection and operating case |
| Daily work | Arrivals/departures, room turnaround, guest recovery, maintenance and departmental duties | Opening checks, qualified coverage, inspections, guest incidents, patrols and attraction conditions |
| Important hold | Room or asset restrictions, maintenance and reservation constraints | Operating hold, missing/failed check, unresolved safety condition |
| Completion rule | Required work and inspection accepted; room availability reconciled with its source | Work may complete separately from an authorised operational release |
| Shared support | Sales, marketing, purchasing, HR, finance, stock and F&B | The same support domains with park-specific demand, policies and responsibilities |

Oracle's operational documentation informs hotel room/task/maintenance relationships. Aquatic reference guidance informs the distinction between recorded checks, qualified responsibility and operational release. Those sources do not replace the actual hotels' or Aquaverse's approved procedures; the US Model Aquatic Health Code is not Thai law.

Eight proposed workflow contracts are documented in detail: hotel fault and guest recovery; room turnaround; park inspection/fault/release; campaign production/publication; sales enquiry to booking; inventory/purchase/receipt; leave and coverage; and end-of-shift handover. Each defines trigger, accountable owner, responsibilities, deadline policy, evidence, escalation and completion. Existing software implements parts of these contracts; complete cross-department automation remains production work.

## 5. Changes in the four applications and website

### Hotel management and employee applications

Departments are directly reachable with a compact comparison of recorded leads, people, availability and work. Department workspaces offer Overview, Team, Tasks, Schedule and Records & tools. The existing specialist operating pages remain available.

The organisation view starts with named people, recorded managers and direct reports, with search/list alternatives. Positions, vacancies and acting cover remain distinct from people. Profiles link to recorded responsibilities and current work.

The employee task flow is preserved. Today now says “No open daily assignments” when that specific queue is clear and separately shows open operational work. A successfully accepted assignment no longer implies that every case or ticket is complete. Failed shared uploads are surfaced before false attachment metadata is recorded.

### Aquaverse management and employee applications

Management navigation exposes Today, Departments, Tasks, People, Money and Reports. The directory covers the existing 18 department definitions. A unified work index supplies the changed department/profile/assistant views while retaining source actions for assignments, incidents, patrols and purchasing decisions. It deduplicates explicitly linked duplicate obligations without erasing independent verification.

Employee tools are easier to reach, including the existing campaign brief, content planning, caption/video, SEO/SEM/GEO, email and influencer draft tools for the relevant role. These are draft/support tools. A saved draft does not establish an external advertisement, message, invoice or CRM update.

### Recordings and cases

Both application families expose two labelled examples: a stock lobby clip and an AI training clip. They are separate from proposed camera positions. Playback was exercised. A park observation created a fictional case retaining the recording reference and a 6.25-second offset; its embedded player loaded that offset.

These clips are not actual hotel or Aquaverse footage, live CCTV, or proof of automated detection. Native scrubber interaction was not successfully confirmed in the browser run; case-offset restoration, playback and HTTP byte-range responses were confirmed.

### Website and guidance

The website source and entry/deployment guidance describe the current review package and distinguish local-browser mode from the shared fictional service. A responsive review guide links the four applications, explains the review journeys and shows current evidence. Older films and screenshots remain labelled references. A new promotional film and a new physical survey/3D geometry validation were not produced.

## 6. Shared work and saving

The included Node service persists isolated fictional workspaces, accepts revision-checked changes, executes current park workflow commands and stores/retrieves evidence. Independent HTTP clients exercised assignment, start, upload, submission, acceptance and refreshed evidence. The browser interface also completed the park flow between management and employee tabs.

The client distinguishes browser-local drafts, pending server saves and acknowledged shared state. Pending snapshot drafts persist for recovery; stale revisions are rejected rather than silently overwriting newer state. Failed workspace switching retains the former connection. Open forms are protected from background replacement. Configured park actions do not silently fall back to a separate local workspace when the shared service is unavailable.

This remains a demonstration service: one Node process, file persistence, a bearer workspace code and preview actors. It is not production login, tenant isolation or business/property authorisation. Evidence is stored inside session files rather than production object storage. The source package excludes runtime sessions and workspace codes. Server hosting, transactional production storage, permissions, backups, retention, monitoring and operational recovery still need implementation and acceptance.

## 7. Reporting evidence and observed workflow results

The actual browser review of Harbour City's seven closed dates, 10–16 December, showed:

| Check | Fictional result |
|---|---|
| Coverage | 7 of 7 daily closes |
| Operating revenue / posted ledger revenue | THB 988,039 in each; difference zero |
| Source ledger | 56 rows |
| Occupancy support | 430 sold room-nights / 560 available room-nights = 76.8% |
| Current work | A separately labelled 21 December snapshot, not historical work for the financial period |

Automated reporting checks covered all four hotel scopes and seven-/90-day periods, including an injected THB 100 reconciliation discrepancy. This confirms the tested calculation/source behavior on fixtures, not real financial correctness or complete report automation.

Two actual browser journeys completed:

1. Aquaverse management assigned a task to an employee. The employee started it, attached a real test file and submitted a result. Management accepted it. The employee then saw the accepted record and feedback after refresh.
2. A hotel employee started an existing assignment, completed its checklist and submitted a result. Management opened the same evidence and accepted it. The employee saw the completed assignment after refresh, with a separate operational ticket still visible.

Both journeys used fictional data. No customer was contacted and no real operating or financial action occurred.

## 8. Verification and remaining limits

The package contains the executable tests and receipts rather than a single unsupported “all tests passed” label. Notable passed checks include 15 shared-service/client checks, a final seven-check client rerun, 17 hotel department scenarios, hotel reporting/source checks, seven upload-failure checks, the assignment-scope clarification, 23 preserved hotel assistant checks, current park model/render/assistant suites, recording-reference/wrapper checks, 250 local entry asset references and six verified media range responses.

Actual browser checks covered the four workspaces, direct departments, people, role tools, recordings, the stated reporting drillthrough and the two complete task journeys. At 320 content pixels, the checked four workspaces, hotel organisation view, website and review guide had no document-level horizontal overflow. A mobile navigation/status overlap and a dialog-action obstruction were corrected. The final inline dialog save indicator and the revised hotel completion wording were observed in the browser.

Some legacy park v11 migration/workflow harnesses use seed fixtures lacking current capabilities and do not pass unchanged. They remain recorded in the verification ledger. Complete Thai localisation, accessibility conformance, every specialty journey, real multi-device/public-origin synchronization, human usability, production recovery and live-source reconciliation remain unverified. Existing historical media and physical models are not relabelled as newly validated.

## 9. How to review this package

Extract the entire ZIP, open a terminal in its `orbit` directory and use Node.js 22 or later:

```bash
node server14.mjs
```

Open `http://127.0.0.1:8765/`. The Windows launcher `START_ORBIT_PREVIEW.cmd` also uses this service when Node is installed. Its Python fallback is explicitly local-only.

Start with `docs/release14/REVIEW_GUIDE.html`. The package's application paths are `/owner/`, `/team/`, `/aquaverse/management.html` and `/aquaverse/team.html`.

To compare independent browsers on the same reachable service, open the shared status panel and join the same service address and workspace code. A new blank code creates another fictional workspace. Another physical device needs a reachable, appropriately configured service; its own `127.0.0.1` is not your computer. Static hosting alone does not provide shared records.

## 10. Required-deliverable map

Paths below are relative to the extracted `orbit` directory.

| Brief deliverable | Included location / status |
|---|---|
| 1. Research and sources | `docs/release14/RESEARCH_ENTERPRISE.md`, `RESEARCH_OPERATIONS.md` |
| 2. Existing-system audit | `SOURCE_AUDIT.md`, `HOSPITALITY_AUDIT.md`, `BASELINE_AND_GATES.md` in the same documentation directory |
| 3. Business-specific requirements | `PRODUCT_AND_OPERATIONS.md`, including eight workflow contracts and explicit assumptions |
| 4. Missing functions and usability issues | Audits, this report and `VERIFICATION.md` |
| 5. Information architecture | `PRODUCT_AND_OPERATIONS.md` and implemented department/person/source views |
| 6. Owner and employee experiences | Four application directories plus `REVIEW_GUIDE.html` |
| 7. Workflow and automation architecture | Product plan, `TECHNICAL_HANDOFF.md`, `service14/`, `shared14/`; production automation remains planned |
| 8. Reporting and source requirements | Product plan, `REPORTING_CHANGES.md`, source-backed hotel reporting implementation |
| 9. Implementation priorities | Product plan and section 11 below |
| 10. Updated dashboards | `owner/`, `team/`, `aquaverse/`; tested review candidate, not a complete production release |
| 11. Updated website | Root website, `demos/`, `platform/`, `start/`, review guide; not publicly redeployed |
| 12. User and technical documentation | `README.md`, `START_HERE.html`, `HOSTING_README.md`, review guide and technical handoff |
| 13. Testing and regression results | `docs/release14/VERIFICATION.md`, `verification/release14/` and executable test files |
| 14. Limitations and production requirements | Verification ledger, technical handoff, this report and product plan |

## 11. Production priorities and acceptance gates

1. **Validate authority and sources with the actual businesses.** Confirm approved people/roles, responsibility, qualification, workflows, financial limits, source ownership and access policies. Use real examples and observed work rather than invented staffing assumptions.
2. **Replace preview identity with production identity and permissions.** Enforce business/property/role authority on the server, including denied actions and independent decisions. A role selector is not authentication.
3. **Establish durable transactional records and recovery.** Migrate the canonical model, evidence and history; test concurrency, retries, idempotency, backup restoration, retention and monitoring.
4. **Connect and reconcile the first valuable sources.** Select PMS/finance or park admissions/operations according to actual availability and value. Show failed, delayed, partial and corrected imports. Approved file imports may be appropriate where APIs are unavailable.
5. **Implement complete approved workflows and scheduled reports.** Finish one end-to-end operating journey and its exceptions before expanding. Define report snapshots, recalculation/correction rules, scheduling and delivery receipts.
6. **Complete language, accessibility and role coverage.** Test real Thai/English users on their devices, including interrupted work, missing cover, rejected evidence and recovery.
7. **Deploy and pilot against a baseline.** Verify the exact hosted origins and shared service. Measure unaided completion, errors, repeated entry, chasing, reporting preparation and service outcomes. The brief's speed goals remain proposed acceptance targets until measured.

The next production milestone is one accepted real operating workflow with accurate source data, clear responsibility, reliable recovery and usable role views. This package supplies a researched, implemented and tested review foundation for that milestone; it does not declare the entire master brief complete.
