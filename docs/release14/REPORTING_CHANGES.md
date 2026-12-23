# Hospitality reporting and source traceability

Work date: 22 December 2026, Asia/Bangkok. This is a source/model audit and implementation handoff; the parent owns live CUA verification and release publication.

## Baseline evidence, before the fix

The audit loaded the actual owner entry scripts in their entry order with the existing fixture data and an isolated in-memory browser-storage harness. It did not edit production records. `core.js` calculates operating figures from `revenueDaily`, adds `sharedOverheadDaily` once for the group, and calculates occupancy from summed room nights. The existing finance model already distinguished operating results, planning assumptions, meter estimates and utility accruals.

Three bounded traceability problems were confirmed:

1. `management.js` used `A.activeTasks()` in report counts and priority rows. Today, department work and the revised profiles used `R.workIndex()`, which includes assignments, operational tickets and case obligations with the established deduplication rules.
2. `polish.js` exported only ledger rows for the daily financial report. Those entries could reconcile revenue and costs but did not contain the room-night inputs required to reproduce occupancy, nor the current assignments and case obligations displayed elsewhere.
3. `finance_planning.js` preserved a 90-day actuals selection on screen, but its Ledger & source records action navigated to `{tab:'ledger'}`. The generic ledger then showed all scoped records, not the selected dates. In the city fixture that was 2,920 ledger rows rather than the 720 posted rows in 90 selected closed dates. Generic register export also ignored its visible search; the new source inspector therefore needs its own exact selector and export.

### Observed fixture counts

| Scope | Legacy report open tasks | Canonical open work | 7-day closes | 7-day posted ledger | 90-day closes | 90-day posted ledger |
|---|---:|---:|---:|---:|---:|---:|
| Group | 1,099 | 2,229 | 21 | 189 | 270 | 2,430 |
| Harbour City | 114 | 278 | 7 | 56 | 90 | 720 |
| Azure Bay | 313 | 649 | 7 | 56 | 90 | 720 |
| Grand Meridian | 657 | 1,287 | 7 | 56 | 90 | 720 |

The seven closed dates were 10–16 December 2026. Revenue and costs agreed to posted entries in every scope; differences were only floating-point precision before rounding to cents. The observed on-duty headcount matched the property-correct headcount in these fixtures; no further attendance change was made in this reporting scope.

## Implemented scope

New, identical files in owner and team:

- `app/release14_reporting.js`
- `app/release14_reporting.css`

Precise hooks were added in both copies of `app/management.js` and `app/polish.js`. The hooks select canonical current work, render its existing assignment/ticket/case actions, make report headline metrics inspectable, and use the same work selector in engineering/security report detail. Existing financial calculations, specialty report sections, report periods, meetings and decision workflows remain in place.

Both entry HTML files load the reporting layer after the department/media layers and before `app.js`. No persistence, financial reducer, task reducer, staff profile, shared14, website or seed-data file was changed by this reporting work.

### Source inspection

The source inspector keeps the report's scope and closed dates. It exposes operating closes and room nights, posted ledger, group overhead, meter rows, current work and current room states. Relevant specialty source collections from the existing report are also available. Source rows keep their existing record-opening handler; current work keeps `v12-work-open` and its original assignment, ticket and case behavior.

The reconciliation panel compares posted ledger revenue and expenses against `A.stats()` for precisely the same dates and scope. Group overhead remains separately inspectable and is included once. Occupancy is explained as total sold room nights divided by total available room nights; the close rows used for that formula are inspectable and exported. ADR and RevPAR definitions remain visible alongside it. Differences are rounded to currency precision, not suppressed; a non-zero difference receives visible emphasis.

The period-based financial records and the current operational snapshot are explicitly distinct. Changing seven closed dates to 90 does not falsely turn current work into historical work. The interface labels the fictional 21 December, 10:30 Bangkok operating snapshot, includes saved workspace changes, and says that an upstream source-refresh timestamp is not supplied. It does not invent a live connection or last-refresh time.

### Export behavior

`Export these rows` uses the same source collection and search predicate as the displayed table, across all result pages. Report source CSV includes all supporting period rows, room-night inputs, shared overhead and canonical open obligations, along with the existing relevant specialty collections. Each exported row identifies its source collection/record and whether its basis is a closed period or a current snapshot. Work rows preserve a distinct obligation key and underlying case/source record IDs.

The legacy generic register export outside the new source inspector was not changed in this bounded task. The new inspector is the exact-filtered export path for report source evidence.

### Navigation

- Original report: `#/city/reports?type=daily&period=7`
- Operating closes / occupancy inputs: `#/city/reports?type=daily&period=7&reportView=sources&source=closes`
- Posted ledger and reconciliation: `#/city/reports?type=daily&period=7&reportView=sources&source=ledger`
- Canonical current obligations: `#/city/reports?type=daily&period=7&reportView=sources&source=work`
- Search adds `sourceSearch`; `p` pages the result but does not restrict export.
- `fp-open-ledger` from owner actuals carries its exact selected closed-date boundaries into this inspector. Staff finance navigation delegates to its previous handler.
- Hotel performance KPI buttons for finance/rooms open the same supporting period with the existing selected 7/30/90 days.

Stable selectors: `.r14-report-sources[data-source]`, `.r14-report-basis`, `.r14-reconcile`, `.r14-report-metric`, `.r14-report-work-link`, `.r14-source-filters`, `[data-action="r14-source-export"]`.

## Verification

Syntax checks passed for the new reporting module and the two precisely edited legacy files. A single substantive cross-scope integration regression in `owner/tests/release14_reporting.test.mjs` passed with exit 0:

- Seven versus 90 closed dates across group and all three properties.
- Ledger/close reconciliation, group overhead exactly once and occupancy reproducible from exported room-night rows.
- Canonical current-work count/export parity across properties, deduplicated obligation keys and explicit current-snapshot metadata.
- Report headline/action rendering uses existing canonical workflow actions.
- Actuals source navigation retains its 90-day boundaries; hotel KPI navigation retains seven days.
- Search-filtered export includes exactly the matching source record regardless of current page.
- An injected 100 THB ledger mismatch remains visible as a non-zero reconciliation difference.
- Existing task handlers and `R.workIndex` remain unchanged; owner/team copies match.

This is model/HTML integration evidence, not a completed visual usability study, production source reconciliation, accessibility-conformance certification, or proof of productivity improvement. The parent is running live CUA checks.

## Research connection

The examined Power BI documentation establishes filtered drillthrough, source lineage and refresh concepts as product capabilities. ORBIT applies those patterns here by retaining the selected period, making source identities inspectable, and separating report generation from absent upstream refresh metadata. Palantir's shared-object/action pattern supports opening the existing source obligation rather than creating a parallel task state. These are design hypotheses supported by product documentation; no causal productivity or staffing claim is made. See `research_enterprise.md` for the exact examined sources and validation plan.
