# ORBIT 14 — product and operations implementation plan

Prepared 22 December 2026, Asia/Bangkok. Scope: the website, hospitality owner/team applications, and Aquaverse management/team applications. The unchanged `ORBIT_13_Website.zip` is the source baseline. This document consolidates the attached master brief, enterprise and operations research, source audit, and Release 14 implementation. The separate verification and deployment records determine which release gates have actually passed.

## 1. Product outcome and evidence boundaries

ORBIT should let an authorised owner understand business conditions, investigate responsibility, and verify the underlying records. Each employee should start with their own priorities, schedule, blockers, deliverables and tools. Routine work should progress within delegated authority; exceptions should reach the appropriate decision-maker with their context intact.

Three evidence categories apply throughout:

- **Research:** documented product patterns, empirical studies or standards linked below. Their transfer to ORBIT requires validation.
- **Observed implementation:** source behavior and specifically recorded tests. Fictional fixtures, model tests and developer browser checks do not establish real operating procedures or human usability.
- **Proposed contract:** intended production behavior, requiring business configuration and acceptance. Numerical usability targets are hypotheses from the brief, not measured findings.

The baseline audit found fragmented storage and work selectors, indirect Aquaverse department access, employee tools below reporting content, and successive hotel renderers hiding existing camera examples. It also found substantial working task, review, leave, evidence, finance and case logic. Release 14 therefore adds focused adapters and views around these capabilities. It does not replace the original models or manufacture staff and tasks to make the application appear complete. See `BASELINE_AND_GATES.md` and the source audit for the original observations.

## 2. Research translated into decisions

[Foundry's object/link model](https://www.palantir.com/docs/foundry/ontology/core-concepts) and [validated Actions](https://www.palantir.com/docs/foundry/action-types/overview) support a useful design pattern: several role-specific interfaces can operate on one connected record through shared commands. ORBIT's proposed implementation uses stable identities, contextual record views and server validation. This is architectural guidance, not a Foundry integration or evidence of ORBIT productivity.

[SAP's Fiori guidance](https://learning.sap.com/courses/ui-development-with-sap-fiori/working-with-sap-fiori-design-guidelines_ab11c169-54de-4f51-87b9-f61c8a5198be) distinguishes worklists, object pages and overviews. [Dynamics workspace guidance](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/user-interface/workspace-form-pattern) focuses on an activity's status, workload and actions. Preserve the approved hotel task interaction; use compact comparable rows for work, contextual detail for investigation, and role-specific tools for execution.

[NN/g task analysis](https://www.nngroup.com/articles/task-analysis/) and [contextual inquiry](https://www.nngroup.com/articles/contextual-inquiry/) call for observing actual work as well as interviewing people. Validate the proposed workflows with staff and real examples before treating department names, steps or approval limits as official. [Progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) supports deferring infrequent controls while keeping responsibility, deadlines, search and common actions visible.

[Bloom and colleagues](https://cep.lse.ac.uk/pubs/download/dp0927.pdf) distinguish organisational effects of access to information from those of cheaper communication. Their manufacturing evidence does not establish a hospitality headcount reduction. [Bernstein's study](https://www.hbs.edu/ris/Publication%20Files/Bernstein_TransparencyParadox_ASQ_June2012_cdaaee20-3a45-4a07-8867-9761a5d4b5e8.pdf) cautions that intense observability can affect learning and concealment; its single-site results cannot be copied into ORBIT forecasts. Measure reduced chasing and reporting work alongside service quality and staff trust. Expose responsibilities and outcomes; do not introduce keystroke, online-time or surveillance productivity scores.

[Toyota's production-system description](https://global.toyota/en/company/vision-and-philosophy/production-system/) recommends understanding and improving work before automating it. The [Process Mining Manifesto](https://www.tf-pm.org/resources/manifesto) makes trustworthy, meaningful event data foundational. ORBIT should automate validated handoffs and exceptions, then analyse recorded events with explicit coverage limits.

## 3. Business-specific information architecture

### Owner and department lead

Use three linked levels: **understand** conditions and decisions; **investigate** a department, person, location or process; **verify** source records, evidence, calculations and history. Maintain explicit business/property and reporting-period context. Search must not require knowing which department created a record.

Release 14 gives Aquaverse direct Today, Departments, Tasks, People, Money and Reports navigation. The hotel retains its existing owner structure and gains a direct compact department directory. Department workspaces share Overview, Team, Tasks, Schedule and Records, with specialist tools still reachable. Named leads, recorded availability and canonical open-work counts link to the same people and obligations. Missing ownership remains visible as unassigned.

| Operating concern | Hospitality experience | Aquaverse experience |
|---|---|---|
| Primary operating units | Property, building, room, reservation, guest stay and service case | Zone, attraction, equipment, operating team, inspection and incident |
| Readiness | Room cleaning, inspection, occupancy and inventory eligibility are separate | Inspection, technical condition, qualification and authorised operating release are separate |
| Demand and handover | Arrivals, departures, occupied-room requests, events and room turnaround | Admission demand, attraction availability, queues, zone coverage and opening/closing checks |
| Specialist work | Room board, attendant assignments, guest recovery and engineering history | Attraction checks, water/utility records, patrol checkpoints and incident response |
| Shared functions | Finance, sales, marketing, purchasing, HR and maintenance share record conventions, with property-specific policy | The same conventions support park-specific triggers, responsibilities and operating limits |

[OPERA's housekeeping model](https://docs.oracle.com/en/industries/hospitality/opera-cloud/26.2/ocsuh/t_housekeeping_using_the_housekeeping_board.htm) separates room condition, occupancy and inventory concerns. Its [task sheets](https://docs.oracle.com/en/industries/hospitality/opera-cloud/26.4/ocsuh/t_tasksheets_managing_task_sheets.htm) connect assignment and attendant execution. These inform the hotel model; actual inspection and room-release policy still require discovery.

The [CDC Model Aquatic Health Code](https://www.cdc.gov/model-aquatic-health-code/media/pdfs/2024/11/5th-Ed-MAHC-Code-508.pdf) is reference guidance for aquatic records and qualified responsibility. It is not Thai law or Aquaverse's approved procedure. Local requirements, manufacturer instructions and qualified operators must determine checks, thresholds and release authority.

### Individual employee

Today should show identity, location, shift, immediate work, blockers and next action. My Tools should open the tools and saved outputs needed for that responsibility. A designer needs briefs, assets and review; a content creator needs drafts and production schedules; an advertising specialist needs configured accounts, budgets and results. Engineering needs assets and instructions; housekeeping needs assigned rooms; sales needs follow-ups and quotations. Department membership alone is insufficient configuration.

Preserve daily goals, learning, evidence submission and end-of-shift reflection. Prefill recorded outcomes and ask only for missing context. Define visibility for private drafts, reflections, HR records, guest information and recordings. Owner oversight remains subject to legitimate purpose and configured permissions.

## 4. Authoritative objects and relationships

The following is the proposed production contract. Existing demo collections are migration inputs, not proof that the complete schema or permissions are already implemented.

| Object group | Required relationships and authority |
|---|---|
| Business, property, department | Every scoped record identifies business/property; department configuration belongs to that organisation. Group services have explicit allocations. |
| Person, position, responsibility | Stable person ID; dated role, manager, department, qualifications and cover. HR supplies approved identity; an unfilled position is not a fictitious employee. |
| Shift, attendance, leave | Scheduled shift, observed attendance and approved absence remain distinct. Cover links to affected work and qualification requirements. |
| Customer, reservation, booking, deal | CRM/PMS/ticketing authority is mapped by field. Quotations are versioned; booking, service delivery and financial settlement remain distinct. |
| Location, asset, inspection | Rooms/attractions link to equipment, instructions, inspection history and active holds. Release records identify authorised decision, evidence and policy version. |
| Case, task, obligation, approval | One accountable case owner; linked execution tasks and independent decisions retain their own owner, state and due date. A derived work index references source type/ID. |
| Supplier, stock, requisition, order | Stock movements, requests, approvals, receipts, invoices and payments are linked records; approval alone does not mean ordered, received or paid. |
| Campaign, project, document, evidence | Objectives link to deliverables, versions, approvals, publication receipts and results. Evidence retains uploader, source, capture time and applicable access policy. |
| Transaction, metric, report | Accounting remains the authority for posted financial records. Definitions identify source rows, scope, period, exclusions, currency and reconciliation state. |

Commands must check actor authority, permitted transition, expected revision and idempotency key, then persist the accepted change and event together. Record event ID, business/property, case/object IDs, actor, previous/new state, source/external ID, business time, server time, reason, evidence and correlation ID. Retries must not create duplicate work or decisions.

Use a derived work index across assignments and genuine case, patrol or approval obligations. Deduplicate only when linked records represent the same current obligation. Preserve a separate independent verification decision. Reuse that selector for counts, search, profiles, department views and supported Ask ORBIT answers. Never treat UI hiding or a demo role selector as server authorisation.

## 5. Eight workflow contracts

These contracts are proposed operating designs. Existing commands cover parts of them; complete automation requires approved procedures and sources. Each deadline is set by local policy and recorded on the work item. No response time, monetary limit or safety threshold is invented here.

### 1. Hotel fault and guest recovery

**Trigger/owner:** a guest or employee report creates one case linked to room and asset. Guest Services owns communication; Engineering owns diagnosis and repair. **Deadline/delegation:** apply property priority policy; dispatch qualified technicians within authority, with a linked Purchasing request when needed. **Evidence:** diagnosis, parts, repair result and guest follow-up. **Escalation:** overdue response, unavailable part, safety concern or room move goes to the designated duty role. **Completion:** required technical verification and guest follow-up are recorded; unresolved dependencies remain open. Reopening retains history. OPERA's [maintenance](https://docs.oracle.com/en/industries/hospitality/opera-cloud/26.4/ocsuh/t_maintenance_managing_maintenance_requests.htm) and [service-order workspace](https://docs.oracle.com/en/industries/hospitality/opera-cloud/26.4/ocsuh/t_service_order_management.htm) provide product references.

### 2. Hotel room turnaround

**Trigger/owner:** an approved checkout or cleaning request creates an assignment owned by Housekeeping, linked to the room and relevant reservation context. **Deadline/delegation:** priority reflects arrival requirements and property rules; a supervisor can reassign with history. **Evidence:** required cleaning checks, exceptions and inspection result when configured. **Escalation:** late checkout, service declined, maintenance hold, missing attendant or failed inspection creates a visible exception. **Completion:** cleaning is accepted and any required inspection passes; inventory readiness changes only through authorised rules and PMS reconciliation. A checkbox must not override a maintenance hold or upstream occupancy state.

### 3. Aquaverse inspection, fault and operational release

**Trigger/owner:** a scheduled inspection, reading exception or reported defect creates a linked attraction/asset case. Operations owns operating status; qualified Engineering/operator roles own assigned checks and remediation. **Deadline/delegation:** approved safety procedures determine urgency, qualification and escalation; an assignment cannot delegate authority the recipient lacks. **Evidence:** checklist version, readings, observations, repair results and release decision. **Escalation:** failed/missing checks, stale readings, unavailable qualified cover or unresolved conditions reach the configured safety authority. **Completion:** technical work can complete separately; reopening requires explicit authorised release with supporting evidence. Ordinary task acceptance, case closure or AI text cannot release an attraction.

### 4. Campaign production and publication

**Trigger/owner:** an approved objective and campaign brief identify an accountable campaign owner and distinct design, content and advertising deliverables. **Deadline/delegation:** publication dates drive versioned due dates; spend and publication authority follow configured limits. **Evidence:** creative versions, copy, approval, budget and external publication receipt. **Escalation:** missing owner, rejected asset, changed budget or failed platform action stays visible. **Completion:** production acceptance and external publication are separate states; performance uses imported results with an attribution definition. A local status change cannot establish that an advertisement was published or money spent.

### 5. Sales enquiry to operational booking

**Trigger/owner:** an enquiry creates or links a customer/deal; Sales owns follow-up and quotation. **Deadline/delegation:** record next contact, offer expiry and event/stay dates; discount and contract authority follow policy. **Evidence:** communication references, quote version, acceptance, booking confirmation and operational requirements. **Escalation:** duplicate lead, expiring offer, capacity conflict, unpaid deposit or cancellation reaches the relevant accountable role. **Completion:** accepted terms, valid resource allocation and acknowledged operational handoff are recorded. Payment and service delivery remain separate obligations; changing a deal to won does not prove either occurred.

### 6. Inventory, purchasing and receipt

**Trigger/owner:** measured stock/expiry or an approved operational request creates a requisition; Purchasing coordinates, while requester, approver and receiver remain explicit. **Deadline/delegation:** record required-by date and authorised financial limits; maintain required independence. **Evidence:** stock observation, quote/order, approval, delivery, inspection and invoice link. **Escalation:** shortage, unavailable supplier, partial delivery, substitution or rejected goods reaches the responsible operating and purchasing roles. **Completion:** accepted receipt updates stock and reconciliation state according to policy. Approval, supplier ordering and payment are distinct actions; duplicate imports must not create another receipt or liability.

### 7. Leave, cover and affected work

**Trigger/owner:** an employee requests a dated interval; authorised HR/line management owns the decision. **Deadline/delegation:** show the decision deadline and affected shifts; cover must have required capability and no conflicting allocation. **Evidence:** request, entitlement context, decision, exact interval and reassignment history. **Escalation:** unavailable qualified cover, overlap, unresolved workload or policy exception reaches the designated authority. **Completion:** approved absence is reflected in the roster and affected responsibilities have an explicit disposition. Keep attendance separate. Withdrawal, partial-day and overnight changes must preserve history and avoid silently restoring outdated assignments.

### 8. End-of-shift handover

**Trigger/owner:** shift end or responsibility transfer produces a summary from recorded work; the outgoing employee confirms new context, and the incoming responsible team receives links. **Deadline/delegation:** handover timing and acknowledgement follow local shift rules; open cases retain owners and due dates until explicitly reassigned. **Evidence:** completed outputs, unresolved issues, blockers, acknowledgement and exceptional notes. **Escalation:** absent successor, unacknowledged urgent issue or offline submission remains visible to the duty role. **Completion:** the handover is saved and received as required; it does not complete unresolved work, approve leave or clock out the employee automatically.

## 6. Reporting and source matrix

[Power BI drillthrough](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-drillthrough) illustrates preserving context between a summary and its supporting rows. [Lineage](https://learn.microsoft.com/en-us/power-bi/collaborate-share/service-data-lineage) and [refresh documentation](https://learn.microsoft.com/en-us/power-bi/connect-data/refresh-data) distinguish source dependencies and refresh stages. ORBIT should show period, scope, calculation, source, last successful ingestion, calculation time, completeness and reconciliation. Screen refresh must not imply newer source data.

| Report/output | Intended authoritative inputs | Definition and inspectable support | Current boundary |
|---|---|---|---|
| Daily operations and exceptions | Work/case events, PMS or admissions, inspections | Open/overdue/blocked by policy; source obligations and unresolved holds | Demo records; external demand feeds unconfigured |
| Department and employee summary | Assignments, accepted deliverables, shifts, attendance | Recorded responsibility, outcomes and availability; separate scheduled from observed | Demo selectors; no employee productivity score |
| Daily/monthly finance and budget variance | Accounting, POS, bank/payment and approved budgets | Posted/reconciled totals, exclusions, tax/currency and transaction drillthrough | Deterministic demo ledgers; external reconciliation unconfigured |
| Sales and bookings | CRM, quotation versions, PMS/ticketing, deposits | Pipeline, next action, booking status and separately settled amounts | Example records; connector and field ownership discovery needed |
| Campaign and marketing | Platform results, approved spend, CRM/booking attribution | Period, attribution window, spend/results and source campaign rows | Example records; no live advertising connection |
| Inventory, purchasing and F&B | Stock movements, recipes, expiry, orders and receipts | Stock valuation/cost method, waste and receipt reconciliation | Registers/examples; import and reconciliation contracts needed |
| Safety, maintenance, security and utilities | Qualified inspections, assets, cases, readings and authorised recordings | Conditions, freshness, history and evidence; missing readings explicit | Demo inspections/cases and illustrative clips; no site feed |
| Weekly/monthly/quarterly review, forecast, briefing | Versioned metric snapshots and approved assumptions | Source-linked comparison, corrections, scenario and uncertainty | Some demo calculations/exports; scheduled generation/delivery planned |

Use deterministic calculations for financial and operating totals. Ask ORBIT may explain those results and retrieve permitted records, naming missing data and sources. Remote AI configuration is disabled by default. Source citations, permission filtering, prompt/action boundaries and evaluation are required before broader AI use. No generated explanation establishes a transaction or safety decision.

Process analysis must distinguish elapsed case time, explicitly recorded waiting and recorded active intervals. Missing event boundaries are unknown, not zero. Publish observation coverage, sample size and reopen behavior before asserting bottlenecks or savings.

## 7. Implemented demo, unconfigured capabilities and planned work

**Implemented in the Release 14 candidate:** hotel direct department comparison and person-first reporting relationships reuse `release12_model.js` work selectors through `release14_departments.js`. Aquaverse `experience14.mjs`, `work-index14.mjs` and `assistant14.mjs` provide direct departments, consistent work counts, compact source-linked work and tools-first employee access. Original task submission/review and safety distinctions remain. Media adapters expose labelled illustrative recordings and timestamped incident references separately from actual-position readiness.

`service14/` and `shared14/` add an isolated fictional workspace service: atomic single-process Node file persistence, revision-checked snapshots for hotel/register/plan/benefit collections, current park commands on the server, and evidence retrieval. Local API tests exercised independent HTTP clients and the assignment lifecycle. This is a demonstration architecture. Final client recovery, refresh and stale-edit behavior must be judged from the verification ledger, not inferred from API tests.

**Production development and configuration still required:** authenticated identity and business/property authorisation are not implemented by the fictional-workspace service. Live PMS/POS/accounting/CRM/ad/HR/sensor/camera connections require a connector-specific assessment, implementation where missing, configuration and reconciliation; their presence is not implied by this list. Approved staff and procedures must be supplied and validated. Production remote AI and scheduled report delivery are not established. Static packages remain local demos unless connected to the configured shared demo service. The five inspected public sites were Release 13; source changes do not establish a public deployment.

**Planned:** authoritative production schema/migration, production persistence and recovery, connector reconciliation, complete cross-department automation, immutable report snapshots and corrections, notification scheduling, broader role-specific tools, and human pilot validation. Existing fixtures and local tests do not prove these capabilities complete.

## 8. Pilot measures and ranked production work

The brief's acceptance targets are **hypotheses**: understand conditions within ten seconds; reach a department within two interactions; reach an employee within two interactions from search; inspect a metric's source directly; report an ordinary issue within thirty seconds; complete reflection within two minutes. Record unaided success, errors, assistance and elapsed time, not just clicks.

Establish a baseline using actual roles and languages, representative desktop/mobile work, and ordinary/busy periods. Compare equivalent workloads; report distributions, sample limitations and changed staffing/volume. Measure reporting preparation, duplicate entry, status-chasing, unassigned exceptions, handover waiting, incorrect closures, rework, service quality and staff trust. Do not promise a percentage saving or management headcount reduction. Accessibility checks should use [WCAG 2.2](https://www.w3.org/TR/WCAG22/) across complete journeys; source/CSS inspection alone cannot establish conformance.

Prioritise remaining production work in this order:

1. **Validate operational authority and source ownership.** Obtain authorised rosters, procedures, real workflow examples, qualification rules, field definitions, financial limits and access/retention policies. Resolve assumptions with department leads and qualified safety personnel.
2. **Establish production identity and isolation.** Replace role previews with authenticated identities, server-enforced permissions, business/property boundaries, independent approvals and tested denial paths. Keep real data out of public fictional sessions.
3. **Build durable transactional storage and recovery.** Migrate canonical objects, evidence and history; implement concurrency, idempotency, durable retries and explicit conflict recovery. Verify backups, restore, retention and monitoring before operational dependence.
4. **Connect and reconcile priority sources.** Start with high-value hotel PMS/finance and park admissions/operational inputs, subject to discovery. Support approved imports where APIs are unavailable. Expose failed, delayed, partial and corrected ingestion.
5. **Complete workflow automation and reporting.** Implement the eight approved contracts, exception routing, report snapshots and scheduled delivery with receipts. Test cross-role completion, rejected actions, unavailable assignees and failure recovery.
6. **Consolidate the platform after preservation tests.** Retire duplicate active renderer chains, share maintained services/components and retain business-specific configuration. Verify source-linked metrics, mobile/Thai/English access and all existing specialist journeys.
7. **Pilot, then expand deployment.** Require verified end-to-end work and reconciled totals before assessing usability gains. Expand only after operational owners accept the evidence, unresolved limitations and recovery procedures.
