# ORBIT 14 verification and release ledger

Prepared 22 December 2026, Asia/Bangkok. Status: **tested review candidate; production and public deployment gates remain open**. The original Release 13 archive is retained outside this package. No public Netlify site was written to during this work.

## Evidence rules

“Passed” below applies only to the named scenario, source version and environment. Source inspection, model tests, simulated client tests, independent HTTP clients and actual browser interactions are different evidence. None establishes measured employee productivity, real-business correctness, full accessibility conformance or universal device support.

## Baseline inspected before changes

The website and four public applications were opened and used in the browser:

- `https://orbit-tech.netlify.app/`
- `https://orbit-hospitality.netlify.app/`
- `https://orbit-hospitality-team.netlify.app/`
- `https://orbit-aquaverse-demo.netlify.app/`
- `https://orbit-aquaverse-team.netlify.app/`

All were Release 13. One initial hotel navigation timed out and subsequently loaded. The audit found a working hotel task list, role workspaces and source models; indirect park department navigation; readiness-only camera landing pages hiding existing sample recordings; browser-local, disconnected persistence; and report work counts differing from the canonical worklist. These were observations of the demo, not claims about Aquaverse's actual operating data.

## Executed automated checks

| Check | Result and limit | Receipt / executable |
|---|---|---|
| Shared API and client recovery | 15 checks passed: independent-client assignment/evidence/review, rejected self-review, snapshot revision conflicts, session/file isolation, origin/session rejection, disk reopen, audit history, malformed snapshot rejection, durable reload recovery, failed switch, delayed reads, stale-form guard and first-load coordination | `verification/release14/shared-service-and-client.txt`; `service14/shared.test.mjs`; `service14/client.test.mjs` |
| Client after final status-indicator edit | 7 client regression checks passed again | `verification/release14/client-final.txt` |
| Hotel daily-assignment scope | Targeted regression passed: an accepted daily assignment does not hide a remaining operational ticket; English/Thai wording and mirrored application files checked | `verification/release14/hotel-assignment-scope.txt`; `owner/tests/release14_assignment_scope.test.mjs` |
| Hotel department/people layer | 17 scenarios passed across group, Harbour City, Azure Bay and Grand Meridian. Original specialist routes and employee/task handlers retained | `verification/release14/hotel-current-regressions.txt`; `owner/tests/release14_departments.test.mjs` |
| Hotel reporting integration | One compound regression passed for 7/90 days in all four scopes, exact source/export agreement, occupancy inputs, overhead once, current-work parity and visible injected 100 THB discrepancy | Same hotel receipt; `owner/tests/release14_reporting.test.mjs` |
| Hotel upload callers | 7 tests passed: failure preserves form and prior source; no failed-file metadata; partial batch keeps only successes; remote success survives cache failure; mirrors match | Same hotel receipt; `owner/tests/release14_uploads.test.mjs` |
| Hotel recording integration | 3 tests passed: exactly two playable examples in each scope, unchanged real-position readiness counts, saved source/time and linked response task | Same hotel receipt; `owner/tests/release14_media.test.mjs` |
| Retained hotel assistant | 23 checks passed after repairing the test loader's root-path scope; employee restrictions, supported questions and missing-period handling retained | `verification/release14/hotel-assistant-regression.txt`; `owner/tests/release13.test.mjs` |
| Park current regressions | All selected suites passed, including 25 Release 14 work/UI assertions, 23 model checks, 21 render checks, 28 retained assistant checks, recording-reference validation, actual media-wrapper dispatch, staff-benefit eligibility and filtered task export | `verification/release14/park-current-regressions.txt` |
| Files/media HTTP | 250 entry references resolve; all four entry responses 200; six recording byte-range responses 206 with correct headers/bytes; private session paths 404 | `verification/release14/assets-and-http.json` |
| Media decoding | Existing lobby and spill assets fully decoded with ffmpeg; H.264 durations 31.04s and 10.0s respectively | `docs/ORBIT_14_MEDIA_REPORT_BASELINE.md`; media provenance files |

The Node runner sometimes reports a standalone script as one test while that script executes several labelled assertions. Counts above name the appropriate level; they should not be added into a misleading single total.

### Existing baseline test limitations

Legacy Aquaverse v11 workflow/migration suites were already failing because their seed-only fixtures omit the current migration/capability setup. They remain legacy tests and are not represented as passing Release 14 gates. Current migrated model, renderer and workflow checks were executed separately.

The hotel Release 13 harness initially failed before assertions because it resolved root-absolute shared assets beneath `owner/`. Its loader now scopes that domain-runtime suite to hotel scripts; shared-service scripts have their own separate suites. The 23 existing assertions then passed. This fixes the harness rather than hiding an application failure.

## Actual browser journeys

The managed Chrome preview served this source package. These are observed UI actions, not screenshots generated from designs.

### Aquaverse: assignment to accepted evidence — passed

1. In management Tasks, assigned **Release 14 browser evidence review** to Mali, with an explicit completion condition and Narin as reviewer.
2. Refreshed the employee application; the same assignment appeared with the correct person, deadline and reviewer.
3. Opened and started it. Uploaded the small fictional `ORBIT_14_Test_Deliverable.txt` through the actual file chooser.
4. Submitted a result. Management's list changed to Awaiting review and displayed the same evidence filename and result text.
5. Accepted it with feedback. Refreshed the employee view; the task appeared under accepted work, with the recorded review retained.

The API suite independently fetched the uploaded bytes from another HTTP client and verified the accepted state. The browser exercise used separate tabs of one browser session; it did not establish a publicly hosted cross-device deployment.

### Hospitality: preserved checklist and review — passed

1. Opened Arisa Wattanakit's existing fictional **Follow up today's sales opportunities** assignment.
2. Started it, checked all three completion items, and submitted a clearly fictional result.
3. Management selected Azure Bay and the review queue, found the same employee and opened the submitted checklist.
4. Accepted with feedback. Employee refresh showed one completed daily assignment, zero open daily assignments and the recorded completion.

A separate operational ticket remained open. This exposed overly broad completion wording; the final copy distinguishes daily assignments from other operational obligations. Acceptance of one work item does not close another source record.

### People, departments and tools — passed within checked journeys

- Both direct department directories rendered; hotel search reduced the directory to Sales & marketing.
- Department → Team → Akarin Rattanakul profile showed the named manager, work, reviewer obligations and direct reports.
- At 320 content pixels, the hotel organization view exposed named people and reporting relationships in Thai without page-level horizontal overflow.
- Park My Tools opened the actual campaign, content, caption/video, SEO/SEM/GEO, email and influencer draft tools ahead of department reporting.

### Recording playback and evidence — passed within checked journeys

- Both park samples loaded at readyState 4 without media errors and played. Hotel Security also loaded exactly two usable samples with the correct durations.
- The park observation button originally did nothing because another wrapper consumed its action namespace. This was fixed and an actual-wrapper integration test added.
- Saved a fictional training observation at **6.25 seconds**. The resulting case displayed the assigned responder, illustrative location, source type and recording offset; its embedded video loaded and sought to `currentTime: 6.25`.
- No sample was counted as a live camera feed. Real-position readiness remained unconnected. Task acceptance, case closure and qualified operating release remain different decisions.
- Native scrubber attempts during the first check did not yield a reliable immediate seek observation. The confirmed seek result is the saved-case player restoring its 6.25-second offset, supported by correct HTTP byte-range behavior.

### Report drillthrough — passed within checked journey

For Harbour City's last seven closed dates, the Occupancy KPI opened operating closes with the same dates and scope:

- Financial dates: 10–16 December 2026; 7/7 property-day coverage.
- Revenue: THB 988,039 in both operating close and posted ledger; displayed difference zero.
- Operating costs: THB 840,800 after displayed rounding in both; difference zero.
- Occupancy inputs: 430 sold room nights / 560 available room nights = 76.8% after display rounding.
- Source selector: 7 operating-close rows, 56 posted-ledger rows, 7 meter rows and the separate current-work snapshot.

These are fictional fixture calculations, not actual hotel financial results. Automated tests also verify the 90-day filter and all properties.

### Narrow layouts and language — bounded pass

At 375 content pixels, checked both management department directories and both employee starting views. At **320 content pixels**, checked all four workspaces, the named-person hotel organization view, website home and current review guide. In these checked pages, document scroll width equalled content viewport width.

A 136px hotel bottom navigation overlapped the shared status indicator. Navigation now has an explicit 112px layout and the status sits above it, with measured 8px separation. The floating status also originally covered a modal action; it is now hidden during application dialogs, with an inline save indicator provided in the dialog header.

Thai switching works in the tested hotel employee and organization views. Some inherited UI labels and fictional record text remain English. Full Thai localisation, real mobile-device testing, keyboard-only completion of every workflow, screen-reader review, 200% text resize and comprehensive contrast checks remain unverified. No WCAG conformance claim is made.

## Screenshots

The three captured JPEGs show actual Release 14 browser state. They are included in the package's screenshot evidence page and saved separately for review:

- `ORBIT_14_Accepted_Work.jpg`
- `ORBIT_14_Report_Evidence.jpg`
- `ORBIT_14_Recording_Evidence.jpg`

Earlier product films and screenshots remain labelled references, not evidence of these changes.

## Release gates still open

| Gate | State / next evidence needed |
|---|---|
| Existing public deployments updated | Not performed; five public URLs remain the inspected Release 13 baseline |
| Hosted shared service across devices/origins | Service code and independent HTTP-client tests exist; HTTPS hosting, allowed origins and actual deployment verification remain required |
| Production identity and business/property permissions | Not implemented by the fictional token/role-preview service |
| Real staff, reporting lines and procedures | Business-approved roster, role interviews and SOP validation required |
| Live PMS/accounting/POS/CRM/marketing/HR/camera/sensor connectors | Not configured; no source import or live refresh claim |
| Scheduled reporting and autonomous workflow jobs | Production scheduler, connectors, reconciliation and delivery controls required |
| Complete reporting provenance | Bounded headline/source fixes pass; every specialty report and historical correction path still needs real-source acceptance |
| Production backup and recovery | File reopen checked; production backup, restore, monitoring, retention, load and failover drills remain required |
| Human usability and business impact | Not conducted; brief's speed and efficiency targets remain hypotheses |
| Full language/accessibility/device acceptance | Not complete; only the specifically recorded narrow/language checks passed |
| 3D/site geometry and site camera accuracy | Preserved existing assets; no new physical survey or camera-location validation performed |

This ledger intentionally does not declare the entire master brief production-complete. It establishes which improvements are implemented and exercised, and gives the next phase a reviewable evidence base.
