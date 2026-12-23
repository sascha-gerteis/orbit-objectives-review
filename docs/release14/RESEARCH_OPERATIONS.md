# ORBIT operations and organisational research

Research date: 22 December 2026 (Asia/Bangkok). Intermediate evidence notes for the main audit; these notes do not establish that any ORBIT capability has been implemented or tested.

## Evidence labels

- **E — empirical research:** results established within the study setting; transfer to ORBIT remains a hypothesis.
- **P — documented practice/product:** a primary organisation's description or official software behaviour; not a causal productivity result.
- **H — ORBIT design hypothesis:** a proposed choice to validate with users and operational evidence.
- **U — unverified local requirement:** requires the business's staff, policies, systems, records or qualified authority.

## Evidence matrix

| ID | Primary source examined | What the source supports | Limits | ORBIT hypothesis and test |
|---|---|---|---|---|
| O1 | Bloom, Garicano, Sadun & Van Reenen, *The Distinct Effects of Information Technology and Communication Technology on Firm Organization*. [Author institution working paper, revised 2013](https://cep.lse.ac.uk/pubs/download/dp0927.pdf); [LSE paper page](https://cep.lse.ac.uk/_NEW/PUBLICATIONS/abstract.asp?index=3346). Final publication: *Management Science* 60(12), 2014, 2859–2885. | **E.** Manufacturing-firm evidence distinguishes access to information from communication costs: ERP/CAD-CAM are associated with greater autonomy in relevant decisions, while intranets tend toward centralisation. The paper mainly studies conditional correlations and strengthens inference using instrumental variables. | It does not show that an owner dashboard removes particular managers, or establish ORBIT savings. Manufacturing, sampled countries and the technologies studied limit transfer. | **H.** Give staff the information and delegated authority to finish routine work. Escalate exceptions. Measure routine decisions completed within authority, escalations, owner interruptions and quality; do not simply count messages. |
| O2 | Bernstein, *The Transparency Paradox: A Role for Privacy in Organizational Learning and Operational Control*, *Administrative Science Quarterly* 57(2), 2012, 181–216. [Author-hosted full paper](https://www.hbs.edu/ris/Publication%20Files/Bernstein_TransparencyParadox_ASQ_June2012_cdaaee20-3a45-4a07-8867-9761a5d4b5e8.pdf); [final publication](https://journals.sagepub.com/doi/10.1177/0001839212453028). | **E.** Embedded observations and a field experiment found that group-level privacy could improve production performance while intense observability prompted concealment. The intervention restricted visibility of activity while output monitoring remained. | Single Chinese manufacturing site; author explicitly identifies generalisability as the largest limitation. Group-level findings do not automatically apply to individual privacy or hospitality. Do not copy the measured improvement into ORBIT forecasts. | **H.** Expose responsibilities, deliverables, decisions, blockers and service results. Exclude mouse/keystroke/online-activity scoring. Pilot staff trust, reporting accuracy, rework and outcome quality, alongside owner visibility. |
| O3 | [Toyota Motor Corporation, Toyota Production System](https://global.toyota/en/company/vision-and-philosophy/production-system/). | **P.** Toyota describes jidoka as detecting abnormal conditions and stopping/escalating; Just-in-Time links processes to actual need. It says to understand and improve manual work before automating it. | A manufacturing operating philosophy, not evidence that any arbitrary software workflow is efficient. Waterpark safety decisions cannot be substituted with a generic automation rule. | **H.** Model triggers, normal conditions, exceptions and responsible responders before adding automatic tasks. Measure duplicate tasks, unnecessary approvals, handover delay and exceptions without an owner. |
| O4 | IEEE Task Force on Process Mining, [*Process Mining Manifesto*](https://www.tf-pm.org/upload/1580737614108.pdf), 2011; [official landing page](https://www.tf-pm.org/resources/manifesto). | **P/research consensus.** Treat event data as an explicit, trustworthy, meaningful input. Let operational questions drive log extraction. Process instances, activities, ordering and temporal/resource data support analysis. It discusses incomplete logs, inconsistent identifiers, different granularity, concurrency and changing processes. | A log is a sample of recorded behaviour; missing events do not prove an activity never occurred. Timestamps alone do not establish hands-on labour or causation. | **H.** Capture stable case/object IDs and meaningful lifecycle transitions. Show observation coverage and distinguish measured waiting from unknown intervals. Verify sampled timelines against real cases before displaying bottleneck claims. |
| O5 | Oracle OPERA Cloud 26.2, [Using the Housekeeping Board](https://docs.oracle.com/en/industries/hospitality/opera-cloud/26.2/ocsuh/t_housekeeping_using_the_housekeeping_board.htm). | **P.** Housekeeping condition, reservation/occupancy context, guest service preferences and room inventory availability are distinct concerns. Clean and inspected are separate when configured. Out-of-order and out-of-service have different inventory consequences. The board links room activity to attendant/start information. | Behaviour depends on OPERA Controls. This is a product model, not proof that the user's hotel uses those configurations or that all hotels use identical rules. | **H.** Keep separate room-condition, occupancy, inventory and guest-preference fields; avoid one overloaded status. Test checkout → dirty → assigned → cleaned → inspected/ready according to the property's configured policy. |
| O6 | Oracle OPERA Cloud 26.4, [Managing Task Sheets](https://docs.oracle.com/en/industries/hospitality/opera-cloud/26.4/ocsuh/t_tasksheets_managing_task_sheets.htm). | **P.** Task sheets support attendant assignment, instructions, rooms, credits, priority changes and room reassignment. Assigned sheets are available to attendants in desktop/mobile task companions. Configured supplies can be included. | Credits are configurable workload estimates, not objective employee productivity. The hotel's assignment and inspection policies still need validation. | **H.** A supervisor's assignment and the attendant's worklist should read one task record. Preserve staff instructions and assignment history. Test reassignment, mobile updates and manager visibility with separate user sessions. |
| O7 | Oracle OPERA Cloud 26.4, [Managing Room Maintenance Requests](https://docs.oracle.com/en/industries/hospitality/opera-cloud/26.4/ocsuh/t_maintenance_managing_maintenance_requests.htm). | **P.** A maintenance request has a room, reason, description, photos, assignee and expected completion date; assignment can reflect skills/qualifications, with mobile access. | This document describes legacy request handling and a 90-day resolved-request purge. ORBIT must establish its own retention requirements; copying vendor defaults is not a retention policy. | **H.** Link faults to assets/rooms, qualified assignees, due dates and completion evidence. Test a fault that requires a part, blocks the room, changes owner and is reopened. |
| O8 | Oracle OPERA Cloud 26.4, [Using Service Order Management Workspace](https://docs.oracle.com/en/industries/hospitality/opera-cloud/26.4/ocsuh/t_service_order_management.htm). | **P.** A shared service-order workspace keeps target, task, priority, status, assignment, dates, notes and photos together. It supports grid/board views, overdue/today/unassigned filters, linked targets and lifecycle updates. | Available fields and actions depend on permissions/configuration. This documents a product pattern, not ORBIT's implementation or a measured usability advantage. | **H.** Give departments the same case with role-specific views and retain the approved task interaction. Test locating unassigned work and opening a task's room/reservation directly without re-entering context. |
| O9 | Oracle OPERA Cloud 26.4, [About Service Order Management](https://docs.oracle.com/en/industries/hospitality/opera-cloud/26.4/ocsuh/t_admin_inventory_service_order_management.htm). | **P.** Service orders can be reached from reservations, profiles, blocks, housekeeping companions and mobile. Resources, resource groups, skills, specialties, priorities and statuses are configurable by property; role/property access governs actions. | The presence of a cross-property template does not mean every property's procedure should be identical. Documented resources include external providers without OPERA access. | **H.** Separate person, dispatch team, department and accountable role; permit contractor assignments without fictitious employee logins. Test cross-property access and continuity when a named assignee is unavailable. |
| O10 | CDC, [2024 Model Aquatic Health Code, 5th edition](https://www.cdc.gov/model-aquatic-health-code/media/pdfs/2024/11/5th-Ed-MAHC-Code-508.pdf), sections 6.4.1–6.4.2. | **P: reference guidance.** The model calls for operating manuals, recorded inspections, incident records, maintenance/water-testing records, staff qualification records and occupancy planning. It assigns inspection responsibility to a qualified operator or responsible supervisor. | US voluntary model guidance, not Thai law and not Aquaverse's SOP. Numerical thresholds, required checks and authority must come from applicable local requirements, manufacturer instructions and qualified operators. | **H.** Treat inspections, readings, incidents and authority to release an attraction as distinct records. Test that ordinary task completion cannot automatically authorise reopening; show data freshness and unresolved inspection conditions. |

## Decisions implied by the evidence, with uncertainty retained

### 1. One connected process, distinct departmental responsibility

**H.** Use a case/workflow record to connect departmental tasks, approvals, messages and assets. Keep one accountable case owner, a current assigned team and a named assignee where assigned. A work item may be unassigned; this must be visible rather than filled with a fictional person. Case ownership should not silently change merely because Purchasing gets a linked task.

**U.** Exact dispatch rules, approval limits, after-hours responsibility, escalation timing, service priorities and required evidence need each business's approved procedures. No evidence here establishes those local facts.

### 2. Housekeeping is not a generic checklist

**H.** A hotel room workspace should combine arrival/departure context, cleaning condition, occupancy, inventory eligibility, guest service preference, active assignment and maintenance holds. These are independent fields with validated transitions. Display guest details only where a role needs them. Preserve chronological changes and identify the upstream source for each field.

**U.** Whether a property requires supervisor inspection before release, uses turndown, permits attendants to change inventory status, or has different housekeeping teams cannot be inferred from its star rating. Configure this from actual operations.

### 3. Waterpark operations need a different operational centre

**H.** Aquaverse's operational workspace should centre on attractions/zones, assigned operating teams, inspections, faults, incidents, queue/attendance observations and utility readings. A hotel's room turnover board should not become the waterpark's main workflow merely by renaming rooms to attractions. Engineering, finance, sales, marketing and HR can share record types and interactions while keeping different operational triggers.

**U.** No official Aquaverse attraction checklist, qualified-person register, operating limits, emergency plan, camera inventory or connected sensor feed has been provided in this research. Treat examples as demonstrations and keep live controls unconfigured until those facts are supplied.

### 4. Transparency should answer operational questions

**H.** The owner should see who is responsible, what was promised, what evidence exists, what is overdue and what decision is needed. Staff can have private drafts and learning notes with an explicit visibility policy. A daily reflection should be prefilled from recorded outcomes and ask only for new learning/blocker context. It should not require retelling completed work.

**U.** The policy for employee reflections, HR documents, guest data and camera recordings requires business ownership and appropriate access/retention decisions. Public demonstration data should not be mistaken for real employee performance.

## Proposed workflow contracts to validate

These are **H** designs, not assertions about existing procedures. No numerical response time or financial approval threshold is assumed.

| Workflow | Trigger and shared records | Roles and proposed completion condition | Exceptions/regression scenario |
|---|---|---|---|
| Hotel air-conditioning fault | Guest/employee issue → service case linked to room and asset → engineering work order → optional part request/approval → repair → service follow-up | Guest Services owns guest communication; Engineering owns technical work; authorised Purchasing/approver handles spending. Close when repair evidence and required guest follow-up are recorded. | Part unavailable; room moved; handover between shifts; case reopened. Closing a work order must not erase a pending follow-up. |
| Hotel room turnaround | Checkout/approved PMS event → cleaning assignment → completion → optional inspection → readiness update | Attendant performs cleaning; configured inspector accepts when required; PMS remains authoritative for reservation/availability. | DND/service declined, maintenance hold, late checkout, inspection rejection and conflict with upstream PMS. |
| Aquaverse attraction inspection/fault | Scheduled inspection or fault → affected attraction/asset → assigned qualified review → remediation → authorised operational release | Operators/Engineering record work; only the locally configured qualified authority can release operational status. | Missing reading, stale sensor, expired qualification, failed inspection, offline mobile update; a task checkbox cannot authorise opening. |
| Campaign production | Campaign objective/date → brief → design/copy/media tasks → approval → explicitly authorised publication → results import | Distinct marketing roles get their deliverables. Complete production with versioned assets/approval; publication has a separate external action receipt. | Rejected asset, changed budget, failed API action; never show published from a local status alone. |
| Sales enquiry to booking | Enquiry → customer/deal → follow-up → quotation version → acceptance → booking/resource allocation → operational handoff | Sales owns follow-up and offer; relevant operations receive booking requirements. Financial settlement is its own record. | Duplicate lead, expired quote, revised date, conflicting space booking, partial payment and cancellation. |
| Inventory and purchasing | Measured stock/expiry or approved request → requisition → supplier quote/order → receipt → stock update/invoice link | Requester, Purchasing, receiver and authorised approver are explicit. Completion requires receipt/reconciliation according to local policy. | Partial delivery, substitute item, expired stock, rejected goods, duplicate import and order cancellation. |
| Leave and cover | Employee request → entitlement/schedule context → approval → roster update → affected assignments reassigned | Employee requests; authorised HR/line role approves; task responsibility remains visible during cover. | Conflicting cover, withdrawn leave, pending decision and no qualified replacement. |
| End-of-shift handover | Shift end → system-derived completed/open work → employee adds unknown context → next responsible team receives case links | Employee confirms summary; unresolved cases keep their owners and due dates. A handover is not automatically a completed task. | Shift changes, offline work, unresolved safety issue and no next-shift assignee. |

## Event data required before process claims

**H implementation contract:** each accepted state-changing event should record tenant/business ID, property ID, stable event ID, case ID, object/task ID, event type, previous/new state, actor and role, source system/external ID, event time, server-recorded time, schema/version, correlation/causation ID and optional reason/evidence reference. Use an idempotency key so a retry cannot generate another task, payment or approval. Restrict event access consistently with the business records.

For duration measures:

- Report **elapsed case time** from case creation to accepted closure with the chosen calendar definition.
- Report **recorded waiting/blocked time** only where explicit enter/leave events exist. Distinguish waiting for staff, parts, customer and approval when recorded.
- Call a started-to-paused interval **recorded active interval**, not proof of continuous hands-on work.
- Mark missing boundaries as unknown; do not fill missing time with zero or infer idleness.
- For open cases report age as of a stated timestamp. Retain reopen events and do not make old failure history disappear.
- Show data coverage, sample size, period and source changes. Compare like processes/loads; no causal savings claim follows from a shorter average alone.

## Discovery that can only be completed with the business

| Input | Whom/what to observe | Decision it resolves |
|---|---|---|
| Current room-turnover procedure and actual PMS field definitions | Front Office, Housekeeping, duty/inspection authority; observe one checkout, one occupied-room clean and one blocked room | Correct room states, assignment triggers, guest constraints and authoritative updates |
| Fault-to-repair history | Guest Services, Engineering and Purchasing; trace one repair needing a part | Actual handoffs, qualified assignees, approval boundaries and closure evidence |
| Waterpark opening/closure and incident procedures | Qualified operations/safety authority and manufacturer instructions | Real checklists, release authority, time sensitivity and missing-data behaviour |
| Campaign and sales examples | Marketing roles, sales staff, quotation/booking records | Deliverables, versioning, calendar needs and external action approvals |
| Current reporting burden | One normal and one busy operating cycle; use brief time diaries and actual report lineage | Baseline report preparation, follow-up and reconciliation work |
| Staff/department/role roster | Authorised HR source; validate with department leads | Real reporting structure, available staff, multi-role exceptions and permissions |

## Pilot measures and release evidence

**H test plan:** establish a baseline before using ORBIT, then repeat representative tasks with the same definitions. Record unaided task completion, retrieval time, number of manual re-entries, handover waiting time, report-preparation minutes, owner follow-ups, incorrect closures and reopened work. Include busy/quiet periods and record workload differences. Sample size and duration must match the eventual pilot; no universal claim is made here.

Essential end-to-end scenarios are (1) manager assigns → employee receives on another authenticated session/device → evidence submitted → manager reviews → deterministic report updates; (2) case handoff across two departments without duplicate facts; (3) unavailable assignee/blocked dependency; (4) denied cross-business access; (5) source-data correction retained in history; (6) retry/offline/conflicting edit; (7) authorised vs unauthorised release/approval. A successful button click alone does not pass a workflow.

## Web references for parent verification

The parent must open a source itself before citing it in the user-facing answer.

- O1 full working paper: `turn887762244view3`; conclusion/limits `turn817999089view1`; institutional abstract `turn331733659view0`.
- O2 full author PDF: `turn755384287view2`; limitations `turn817999089view0`; publisher `turn839507732search1`.
- O3 official TPS: `turn755384287view3`.
- O4 full manifesto: `turn479018462view1`; quality/question-led extraction `turn817999089view2`; incompleteness `turn331733659view4`.
- O5 Housekeeping Board: `turn479018462view2`.
- O6 Task Sheets: `turn479018462view3`.
- O7 Maintenance 26.4: `turn331733659view1`.
- O8 Service workspace: `turn887762244view0`.
- O9 Service configuration: `turn887762244view1`.
- O10 CDC 2024 MAHC: `turn887762244view2`; operation-record passages `turn945706475view5`.

Each retrieved webpage's summarisation allowance is 200 words. The evidence rows are deliberately concise. If these notes are combined with a longer report, keep cumulative source-derived descriptions within each allowance; ORBIT proposals must remain explicitly labelled as our hypotheses.
