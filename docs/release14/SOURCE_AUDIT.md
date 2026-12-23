# ORBIT 13 source audit and preservation inventory

Prepared 22 December 2026, Asia/Bangkok. Source: extracted `ORBIT_13_Website.zip` at `/workspace/scratch/3b3c7a7d60ba/orbit`. This is a source audit with the explicitly listed local tests below. Live-browser observations are maintained separately by the coordinating agent. No live backend, integration or production permission boundary is inferred from static UI code.

## 1. Release and source authority

The archive README identifies release 13, prepared 21 December 2026, covering the website and four dashboards. The GitHub `sascha-gerteis/orbit-aquaverse` README inspected separately identifies release 11 and an unintegrated v8.3 backend scaffold. Consequently, this archive is the implementation baseline; the older repository is not silently treated as current source.

No `AGENTS.md` was found by the source inventory. Existing hotel owner and team directories contain duplicate application implementations. Their entry HTML loads many generations of patches, from base `management.js` through `release13_experience.js`. Those are active override chains, not independent dormant files.

## 2. Functionality inventory and preservation decisions

| Capability | Existing implementation / exact source seam | Observed implementation status | Preserve / required change |
|---|---|---|---|
| Management and employee entry points | `owner/index.html`, `team/index.html`, `aquaverse/management.html`, `aquaverse/team.html` | Working static entry definitions; public deployment testing belongs in live audit | Retain all four and their current source identity |
| Hotel task list | `owner/app/release12_model.js` → `workIndex`; `release12_experience.js` → `taskRow`, `workPage` | Assignments, operational tickets and case steps are merged; linked task IDs are excluded to avoid double-counting | Preserve approved interaction and selectors; extend consistently |
| Aquaverse task model | `aquaverse/work/model.mjs` → `execute`, task assign/start/check/submit/review/carry branches | Named employee/reviewer, state transitions, revisions, command IDs, deliverables, evidence, help and history exist | Retain commands; do not replace with UI-only success state |
| Aquaverse task display | `aquaverse/work/experience12.mjs` → `taskRows`, `tasks`; `app.js` → `taskCard`, `taskModal` | Filters only `state.tasks`. Incidents, patrols and purchasing obligations remain separate. Cards already show person/department/reviewer/deadline | Use compact work rows and unified derived index with original source actions |
| Daily work and learning | `aquaverse/work/app.js` → `today`, reflection functions; `model.mjs` reflection branches | Daily goal, priorities, learning, auto-preserved drafts and end-of-shift submission exist | Retain identity, shift context and separation from task acceptance/clock-out |
| Aquaverse departments | `departments11.json`; `experience11.mjs` → `departmentCards`, `departmentWorkspace` | 18 fictional proposed departments. Existing workspace tabs are Overview, Records, employee Tools, Work & handover | Add direct directory and Team/Tasks/Schedule; retain operational registers/tools |
| Aquaverse routing | `app.js` → `shell`; `experience12.mjs` → `mapped`, `configureLegacy`, `handleAction` | Department directory is indirect. Security/HR/Finance selections change page context differently | Keep department context and obvious access to specialist workspaces |
| People and organisation | `operations12.mjs` → `normalizeRegistry`, `LEADS`, `managementScope`; `experience12.mjs` → directory/organisation | Current model test validates 126 canonical profiles, one owner root, explicit managers and capabilities | Reuse IDs, names and reporting relationships. Do not invent official staff |
| Hotel people hierarchy | `management.js`, `org_admin.js`, `polish.js`, `final_tune.js`, `release.js`, `v5_staff.js`, `people_directory.js`, `release12_experience.js`, `release13_experience.js` | Multiple overrides of `A.people` / `A.organizationView`. Latest release12 organisation is position-first; latest profile route differs from older chart focus hooks | Consolidate active journey only after regression checks; retain vacancy, cover and cycle validation |
| Cases and escalation | `aquaverse/work/operations12.mjs` → `executeOperations`; `experience12.mjs` → `openCase`, `caseAction` | Create, route, acknowledge, assign, resolve, independent close and reopen exist with history | Keep separate from task acceptance and asset release |
| Leave and coverage | `operations12.mjs`; hotel `release12_model.js` | Exact intervals, overlap/qualification checks, dated cover, separate attendance and roster states | Preserve overnight/partial-day semantics and permission checks |
| Purchasing | `operations12.mjs` → purchase review; `experience12.mjs` → purchase | Independent authorised approval and history exist; no external ordering/payment | Add pending decision to work index; do not mark sent/paid |
| Finance and staff benefits | `shared12/financial-model.mjs`, `financial-controls.mjs`; `finance11.mjs` | Deterministic calculations, separate FOC value/cost, draft/approval/payment states, forecast assumptions | Preserve calculations and period labels; reconcile shared persistence separately |
| Reporting | `experience11.mjs` → reports; `domain11.mjs` → daily operating close, department metrics | Fictional source registers and exports; historical source documents are distinct | Do not imply live automatic connector refresh |
| Ask ORBIT | `assistant13.mjs`; hotel `release13_experience.js`; `shared13/ai-client.js` | Supported record-answer logic plus optional remote explanation transport | Keep sources and role-visible context. UI is not authenticated authorization |
| Optional live AI | `orbit-ai-config.js`; `netlify/functions/orbit-ai.mjs` | Configuration is explicitly disabled. Browser access code is memory-only. Remote transport uses supplied demo context | Do not enable or claim configured without a real service |
| Cameras / recordings | Hotel `media_controls.js` and later overrides; Aquaverse `experience12.mjs` → security | Earlier hotel source contains labelled demo player, user recording setup and timestamped incident flow, but later registered-camera view supersedes default samples; park camera panel is readiness placeholders | Restore clearly labelled playable examples without claiming live feeds or detection |
| Media failure states | `media_controls.js` → `inspectVideoSource`, `hydrateLocalVideos`; help renderers | Decoder/duration errors and source labels exist | Reuse controls, keep unavailable states explicit |
| Backup and restore | Hotel `persistence.js`; browser storage and attachment DB | Browser backup includes evidence and validates structure; rollback retains prior workspace on failure | Preserve; do not call a browser export a server backup |

## 3. Connected-record finding: there is no active shared service

Aquaverse `app.js:request()` calls `demoRequest()` unconditionally. `demo-storage.mjs` persists the workspace and files in IndexedDB database `orbit-aquaverse-public-demo-12`. It dispatches a same-origin localStorage notification to prompt other tabs. The current public owner principal is fixed to `public-demo-owner`; the role selector is intentionally a demonstration selector.

Aquaverse operational registers are a second local store: `domain11.mjs` uses `orbit-aquaverse-11-operations` in localStorage. Some canonical model collections are projected into these registers by `setOperationalSnapshots()`. A new shared service must account for both stores rather than sharing the task state alone.

Hospitality `core.js` stores changed records under `orbit-hospitality-workspace-v6`, with seed + created records + patches + preferences. Evidence files use IndexedDB. `A.atomic()` preserves the prior in-memory state on a failed persist. Same-origin browser updates are not a cross-device or cross-hostname service.

Shared financial controls use additional localStorage keys `orbit12-financial-{industry}-{property}`. Therefore sharing only hotel patches or Aquaverse tasks would leave benefits and finance inconsistent.

Hotel `v6_connection.js` contains a disabled `window.ORBIT_SERVER` bridge. When enabled it clears a protected subset, relies on `/api/session`, `/api/bootstrap`, `/api/cases`, `/api/attachments` and blocks many unrelated source-module writes. The current archive does not contain that matching hotel API. Merely setting the flag would break capabilities rather than connect release13 completely.

`aquaverse/connected-source/` is explicitly an earlier unintegrated scaffold. Its `package.json` is v8.3.0, its Node server serves a retained `public/` frontend, and its API imports its own old model. It offers a possible reference for server commands/storage, not a deployed service behind this UI. The current v13 model, operational registers, financial controls and identities need explicit adapters/migration.

Production authentication, per-business/property authorization, schema migration, audit storage, concurrency and external connectors remain separate implementation requirements. A public fictional collaboration service can demonstrate shared records but must be labelled accordingly.

## 4. Structural causes behind the reported UX problems

1. There is no single work selector in Aquaverse. An employee's task cards, cases, patrols and approvals are generated by different queries. A count can therefore be internally consistent with one module while hiding meaningful work elsewhere.
2. Department navigation is governed by route remapping layered on the legacy department renderer. Special departments jump to another module, so users lose their department context.
3. The existing employee My Tools view starts with a department overview and metrics; useful tools appear afterward. It is a reporting-oriented landing page for a work-oriented destination.
4. Hospitality loads multiple generations of view overrides. Earlier camera and organisation functionality still exists in source but can be hidden by later renderers. File presence is insufficient evidence that a feature is reachable.
5. Most task fixtures are generated from department templates for each on-roster employee. Their quantity is not evidence of distinct real operating obligations. Do not pad work counts to simulate completeness.
6. The universal browser-local storage assumption fails as soon as owner/team packages use different hosts or devices. Separate deployment links do not connect records.

## 5. Focused implementation scope before source changes

Add an Aquaverse `experience14.mjs` wrapper around the existing v12 experience and a scoped stylesheet. Keep state commands untouched. Expose Departments directly. Show a compact searchable directory and a persistent department shell with Overview, Team, Tasks, Schedule and Records. Add explicit named-head and employee links.

Create a pure derived work-index module for current visible tasks, incident response obligations, incomplete patrols and pending purchase decisions. Every item retains source type/ID, employee, department, status, deadline, reviewer where applicable and next action. Deduplicate a task and incident only when their source identity and current responsibility represent the same obligation; a separate closure decision must remain visible. Unknown ownership is visibly unassigned, never guessed.

Replace the management task-card grid with the approved hotel-style compact rows and equivalent status/department/person/period/search controls. Use the same index for employee/profile and department counts. Preserve source-specific forms: task submission/review, case resolution/close, patrol checkpoint, purchase decision.

Leave camera extensions to the assigned media workstream. Leave shared-record transport/service integration to the coordinating agent. Neither a UI wrapper nor a public demo role selector establishes production access control.

## 6. Tests performed on unchanged source

The following are local code tests, not deployed-browser tests:

- `work/test-model12.mjs`: 23 domain checks passed, including canonical people, role capabilities, exact leave intervals, idempotent migration, cases and independent closure, purchase approvals and patrol evidence. Its migrated fixture reports 126 profiles, 213 tasks and 109 shifts.
- `work/test-assistant13.mjs`: 28 record-answer / visibility / missing-source checks passed.
- `work/test-render12.mjs` was included in the baseline command; detailed receipt should be captured before declaring its full result.
- Legacy `tests/workflow11.test.mjs` and `tests/migration11.test.mjs` fail against the current model. The v11 workflow setup calls `seed()` without current `migrateOperations()`; its old actor fixtures lack the capabilities now required by `managementScope()`. These are stale regression fixtures, not sufficient evidence that the migrated UI flow fails. They still require replacement with equivalent current-model tests, not deletion of expectations.
- Hotel `tests/release13.test.mjs` cannot load its packaged scripts: it resolves root-absolute `/orbit-links.js` underneath `owner/` and raises ENOENT before assertions. This is a test packaging/harness failure; the UI outcome remains unverified by that test.

## 7. Regression requirements for the scoped changes

| ID | Scenario | Required evidence |
|---|---|---|
| Q14-01 | Direct Departments from management | One navigation action; all 18 current configured departments accessible |
| Q14-02 | Department → named head → current work | Same employee ID and count in directory, profile and work list |
| Q14-03 | Department Team/Tasks/Schedule/Records | Filters retain department context; each relevant source opens |
| Q14-04 | Unified work index | Includes true case/patrol/approval obligations, preserves source IDs, does not double-count linked duplicate obligations |
| Q14-05 | Assign → employee receives → submits → reviewer accepts/returns | Existing command semantics, history/evidence and source safety state preserved |
| Q14-06 | Case resolve → independent review/close | Distinct decision remains visible; task acceptance never closes/reopens an attraction |
| Q14-07 | Person / department / task counts | Same canonical selector and role-visible records |
| Q14-08 | Search, filters, pagination and back | Correct result set and retained query/context |
| Q14-09 | Employee My Tools | Tools and saved outputs appear first; specialist workspace accessible |
| Q14-10 | Mobile and keyboard | Readable rows, visible named ownership, operable controls; no required horizontal panning |
| Q14-11 | Missing data / unavailable source | Explain state and recovery; no fake success or guessed employee |
| Q14-12 | Separate hostname/device | Tested only after shared-record service is wired; localStorage never counts as a pass |

## Remaining limitations

This audit does not establish real Aquaverse employees, official departments, policies or service workflows. Existing source explicitly uses fictional configurable records. Production integration requirements must be validated with approved rosters, procedures, authorized systems and the operating team. Browser usability and elapsed-time targets require human task testing; source inspection alone cannot prove them.

## 8. Scoped Aquaverse implementation completed after audit

The additive release14 implementation is in `aquaverse/work/experience14.mjs`, `experience14.css`, `work-index14.mjs` and `assistant14.mjs`. The management shell now directly exposes Today, Departments, Tasks, People, Money and Reports. Existing Operations, Sales & Marketing, Approvals and Security experiences remain reachable through context and explicit actions.

The department directory uses compact rows with head, people, on-duty and open-work counts. Department details include Overview, Team, Tasks, Schedule and Records; people links open one profile with named manager, shift and the same canonical work counts. The task queue uses compact rows and search/status/period/department/person/type filters. Source actions remain the existing task, case, patrol and purchase handlers. Returning to Departments opens the directory directly, and count drillthrough clears conflicting stale filters.

The derived work index does not create or modify source records. It includes role-visible assignments, incidents, patrols and purchase decisions. An explicit same-person Follow up task replaces the corresponding active case response obligation; independent case verification remains visible after resolution. If the recorded resolver is also the declared reviewer, the next independent reviewer is shown as unassigned rather than invented.

Ask ORBIT's work-answer adapter uses the same index. Other financial, leave, period, permission and missing-source answers delegate to the prior implementation. Employee My Tools starts with role-relevant tools and saved outputs, with the operational workspace and own benefit views directly accessible. All staff and workflows remain the existing fictional demonstration data.

### Verification receipt

`node --test work/test-experience14.mjs` passed 25 focused model/render assertions. The complete receipt is `/workspace/scratch/3b3c7a7d60ba/audit_evidence/aquaverse_release14_tests.txt`.

The checks include original-source IDs, non-mutating selectors, Bangkok deadline semantics, exact person-count filters, deduplication and independent review, the current migrated assign → receive → start → submit → return → resubmit → accept flow, unchanged asset hold, role-visible task filtering, answer/list count agreement, all 18 departments, named-head/team/schedule/register views, explicit unassigned campaign ownership, 20-row pagination, stale-filter recovery, direct directory return, profile counts and retained task detail handlers.

The test fixture creates one extra assignment to exercise the full workflow; its post-test counts are not production or initial-demo counts. These are local code/model/render checks. Browser layout, external hosting, cross-device synchronization and production authentication are not established by this receipt and must be reported by their respective workstreams.
