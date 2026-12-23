# Hospitality department and people implementation

Work date: 22 December 2026, Asia/Bangkok. Baseline: `hospitality_audit.md`. Changes are additive to the existing Release 13 applications.

## Delivered code

- `owner/app/release14_departments.js` and identical `team/app/release14_departments.js`.
- `owner/app/release14_departments.css` and identical `team/app/release14_departments.css`.
- `owner/tests/release14_departments.test.mjs`.
- Script/style references inserted in `owner/index.html` and `team/index.html`. By coordination with the media agent, its `release14_media.js/css` references are also inserted after the department files. No other HTML structure was changed by this work.

## Resulting behavior

The existing Operations navigation destination is explicitly labelled Departments, and Departments is a persistent shortcut. The directory is a searchable comparison table with names of recorded department leads, local/shared people counts, clock-ins observed in the selected property scope, open work, review obligations and blockers/waiting. Energy & water remains accessible as an operating area rather than being given invented department staffing. Mobile CSS renders the same semantic table as compact labelled rows.

Each actual department gains common Overview, Team, Tasks, Schedule and Records & tools navigation. Overview provides named responsibility, canonical work and submitted updates. Team opens existing person profiles and positions. Tasks retains the original assignment, operational-ticket and case-detail handlers. Schedule includes exact dated roster intervals, work due on the selected day, and the department's existing scheduling tool where available. Records & tools delegates to the original departmental implementation; original tabs and deep links remain reachable. The financial ledgers, security incident flows, purchasing, room operations and other specialist tools are preserved.

The owner organisation view now starts with named people and direct reporting relationships. A recorded manager chain leads to the focused person and visible direct reports. Users can open a profile or explore any reporting branch, and can search or use an employee list. Vacancies and acting cover remain inspectable. The existing organisation editor and its hierarchy/allocation validation remain unchanged.

Owner profiles use the canonical work index across assignments, operational tickets and case obligations. Assigned work and obligations as a reviewer are distinct. Submitted updates are shown; employee drafts are not exposed. Existing employee profile permission logic is retained when a profile action originates in the staff application. No employees, reporting lines, clock-ins, outcomes or work records were created by these UI files.

## Routes and selectors

| Destination | Route |
|---|---|
| Department directory | `#/city/departments` (also group, azure, grand) |
| Department overview | `#/city/departments/engineering?deptView=overview` |
| Department people | `#/city/departments/engineering?deptView=team` |
| Department work | `#/city/departments/engineering?deptView=tasks` |
| Department schedule | `#/city/departments/engineering?deptView=schedule` |
| Existing specialist tool | `#/city/departments/engineering?deptView=records&tab=preventive` |
| Preserved earlier deep link | `#/city/departments/engineering?tab=preventive` |
| Named reporting branch | `#/city/people?tab=organization&orgPerson=<existing-person-id>` |
| Accessible people list | `#/city/people?tab=organization&orgView=list` |
| Department reporting focus | `#/city/people?tab=organization&orgDept=engineering` |

Stable DOM selectors: `.r14-departments`, `[data-department]`, `.r14-department-workspace[data-department-view]`, `.r14-section-tabs`, `.r14-person-list`, `.r14-work-row`, `.r14-organization`, `.r14-org-root`, `.r14-profile`. New actions are namespaced `r14-*`; work opening keeps the existing `v12-work-open` handler.

## Verification completed

Syntax: `node --check owner/app/release14_departments.js` passed after final small refinements.

Model/HTML integration: `node --experimental-vm-modules owner/tests/release14_departments.test.mjs` passed 17 named scenarios. The cross-scope scenarios exercise all common department sections and all original specialty tabs in group, Harbour City, Azure Bay and Grand Meridian. They also verify names/counts from records, shared-person deduplication, scope-correct observed clock-ins, person-first reporting, search and empty states, canonical case obligations, employee-safe profile delegation, Thai labels, unchanged task handlers, unchanged Today/My Team/employee org view functions, unchanged organisation editor and unchanged people/position/department seeds.

The final small refinements remove a redundant repeated name link, expose additional reviewer obligations beyond the first 12, avoid inventing a time for date-only deadlines, show both dates on overnight profile shifts, and connect schedule views to dated work and native department calendars. The suite was rerun after these final refinements and again passed all 17 scenarios (exit 0).

## Remaining verification and limitations

The parent has verified both new department directories render in the live browser. Remaining mobile and browser interactions are owned by the parent's browser audit. The local Playwright package is installed, but its Chromium executable is missing. The alternative `/usr/bin/chromium` wrapper points to a missing executable too. No claim of completed visual QA is made from the source/model tests.

These remain fictional demonstration data. The new UI does not establish production staff identities, data-source connections, secure authentication, live CCTV, server persistence, or cross-device synchronization. The root is handling shared-record infrastructure separately. No employee usability testing or measured productivity improvement has been established. Existing English-only source descriptions/legacy screens may still require translation review even though the new navigation and controls are bilingual.

The implementation follows the examined patterns in `research_enterprise.md`: object context, work-oriented views, directly accessible essential actions, progressive disclosure for uncommon details, and an inspectable distinction between planned work and observed attendance. Those principles guide the design; their success in this business remains a pilot hypothesis.

## Follow-up source traceability and mobile navigation

The approved bounded reporting follow-up is documented in `hospitality_reporting.md`. It adds period-preserving source inspection/export, reconciliation and canonical current-work report hooks; its cross-scope integration regression passed. The parent mobile audit found the inherited management navigation growing to 136px. The department CSS now defines a 3×2 navigation grid at `calc(112px + safe-area-inset-bottom)`, with wrapped labels and equal rows. The parent owns the live remeasurement and positions the shared status strip above the measured navigation.

## Final employee Today scope clarification

The parent's live assignment journey reached acceptance successfully, then exposed a misleading completion statement: the daily assignment queue was complete while an operational ticket remained open. The final copy-only follow-up in mirrored `app/v9_staff.js` labels the hero and progress counts as daily assignments, including “No open daily assignments.” The mirrored `app/release12_experience.js` shows the existing canonical non-assignment open count near the top, uses the existing `v12-work-open` action for its first record, and retains the operational list with an explicit count and assignee/reviewer scope. This supersedes the earlier statement that Today was entirely unchanged: its count labels and operational summary changed; task actions, selectors, checklist, submission/review semantics and backend did not.

`owner/tests/release14_assignment_scope.test.mjs` passed the targeted accepted-state regression for the existing fictional Arisa Wongchai fixture: one daily assignment completed, zero daily assignments open and one operational ticket still open. It checks English/Thai copy, the visible separate operational count, existing source link and mirrored files. The parent owns live browser verification of the full assignment journey.
