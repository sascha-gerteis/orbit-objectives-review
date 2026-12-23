# Hospitality department and people audit — baseline before changes

Date: 22 December 2026 (Asia/Bangkok). Source inspected: `/workspace/scratch/3b3c7a7d60ba/orbit/owner` and `/team`, current Release 13. This file records source observations; root is separately recording deployed-browser evidence. No usability study with employees has occurred.

## Baseline inventory

| Existing feature | Implementation evidence | Preserve |
|---|---|---|
| Owner entry points | `release12_experience.js` `nav()` replaces the sidebar/mobile nav with Today, People, Operations, Sales & Marketing, Money, Reports; Release 13 adds the essential shortcuts. | Existing routes, scope selector and quick task/approval access. |
| Department operations | `v9_owner.js` `directory()` and `department()` expose the original departmental tabs through `departmentTabs` and `departmentContent`. | Room board, reservations, rates, housekeeping readiness, equipment, work orders, PM, security, F&B, finance, HR, commercial, purchasing, guest services, IT and utilities. |
| Three hotel configurations | `data.js` includes Harbour City (city), Azure Bay (azure), Grand Meridian (grand), actual fixture departments and different staff/room/service profiles. | Existing records, configuration differences and each property's scope. No new employees or policies. |
| Work aggregation | `release12_model.js` `workIndex()` merges assignments, operational tickets and case obligations, suppressing linked-ticket duplicates. `release12_experience.js` supplies authorised work filtering, review queues, inclusive due dates and CSV. | Work identities, state transitions, deduplication, evidence/reviewer requirements and all filters. |
| Employee tasks and learning | `v9_staff.js`, `v8_workspace.js`, `release12_experience.js` and `release13_experience.js` provide role-aware Today, My Tools, Schedule, My Team, task completion/review and daily updates. | Approved hospitality task experience and staff visibility checks. |
| People directory/profile | `people_directory.js` provides search, department and work filters, reporting managers, role purpose, profile, work and submitted updates. | Searchable records, existing photos and role descriptions. |
| Organisation model and editing | `release12_experience.js` `organization()` and `positionOpen()`; `org_admin.js` validates occupied managers, hierarchy cycles, hotel boundaries, protected leadership, allocation limits, reasons and concurrent edits. | Existing edit safeguards, vacancies, positions, acting cover and shared services. |
| Attendance/leave | `release12_model.js` distinguishes approved leave, planned roster and observed clock-ins; exact intervals and relief qualifications are present. | Do not equate planned shift or working task with a clock-in. |

## Findings

| ID | Observed source issue | User consequence | Proposed change |
|---|---|---|---|
| H01 | Departments is reached through a nav item named Operations, while other department views have separate nav labels. | The user must guess where the complete organisation lives. | Name Departments directly in navigation and persistent shortcuts. Retain existing operations routes. |
| H02 | The directory contains large reference-image cards with one metric, no named head, workforce or outstanding work. | Scrolling and opening pages are required to compare basic responsibilities. | Searchable compact department table derived from department/people/work records. |
| H03 | A utility area is appended to department definitions even though it is not a staffed department. | An operational area can be mistaken for an organisational unit. | Keep Energy & water directly accessible as a related operating area; do not invent a headcount or department lead. |
| H04 | Department pages have different tool tabs without common access to Team, Tasks or Schedule. | Finding a person or pending work varies by department. | Add Overview, Team, Tasks, Schedule and Records navigation; retain original specialty tabs inside Records and preserve their deep links. |
| H05 | Org chart department groups are collapsed, position title precedes employee name, and opening a role requires another step for the person. | Employees and actual reporting relationships are harder to see. | Person-first reporting branch with visible names/photos and direct profile access, plus searchable accessible list. Positions and vacancies remain separately inspectable. |
| H06 | Directory count uses canonical `R.workIndex`, but current task and profile use only `v8Assignments` plus a separate tickets list. | The count and displayed obligations can differ; case steps are omitted. | Use the same canonical work selector in owner profiles and show assigned versus reviewer obligations separately. |
| H07 | Owner profile helper does not independently enforce staff visibility if called in a staff route. | A new common component could accidentally expose owner-only work. | Explicitly retain the existing staff profile handler/permission path; the new owner profile must not be usable from an employee route. |
| H08 | Release 12/13 add English-only navigation/summary strings over older bilingual screens. | New navigation can stop responding to the language selector. | Make new UI strings Thai/English and test both, while documenting legacy translation gaps if they remain. |

## Scope and implementation constraints

An additive `release14_departments.js` and matching CSS will be mirrored in owner/app and team/app. Only their script/style references will be inserted into the respective HTML. No storage, task reducer, financial reducer, seed data, camera implementation or organisation editor changes are included. Old specialty routes remain supported. New selectors reuse existing records and do not infer official staffing from hotel star rating.

## Regression scenarios to verify

- Department directory counts equal the canonical records in each of the three hotel scopes and group scope; shared employees are identified, not presented as local FTE.
- Named heads come from `departments.managerId`/position records, not a guessed title ordering.
- Department Tasks opens the existing task/case detail and preserves review/evidence semantics.
- Every original departmental tool tab remains reachable, including financial special pages and security.
- Person profile shows canonical obligations with named reviewer and source type; case tasks do not silently disappear.
- Org navigation follows recorded manager relationships, handles missing/unassigned data, retains vacancy and acting-cover access, and has an accessible mobile list.
- Employee routes retain existing self/team restrictions and the approved Today/task/learning experience.
- New labels render in Thai and English; new controls work with keyboard and small viewports.
- Shared storage and cross-device behavior are handled and verified by root's separate foundation work, not claimed from these UI changes.

## Evidence limits

The baseline seed reports 1,006 people and 1,006 positions before later runtime fixtures, with 42 department records and 12 department definitions. These are existing fictional demonstration records, not actual staff or real hotel headcount. Runtime selectors must count their current records rather than hardcode these figures. The operating snapshot is 21 December 2026; the project work date is 22 December. Current data freshness should remain explicit.
