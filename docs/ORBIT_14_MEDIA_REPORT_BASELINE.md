# ORBIT 14 baseline: recordings, reporting and website claims

Inspected 22 December 2026. This is a source/media baseline, not a claim of browser or deployed acceptance. Source snapshot: the release 13 files supplied under this project; the workspace is not itself a Git checkout.

## Recordings and incident workflows

| Finding | Source evidence | Consequence / bounded correction |
|---|---|---|
| The hotel security landing shows camera placeholders and zero live feeds. | `owner/app/release12_experience.js`, `securityPage()`, is duplicated in the team bundle. | Zero live feeds is accurate, but the landing hides bundled working samples. Surface sample recordings and their existing review controls while keeping camera inventory and live state distinct. |
| A more complete recording workflow already exists. | `owner/app/media_controls.js`, `camerasView`, `camera-review`, `incident-new`, `incident-save`, and the `incidents` record renderer. | Preserve native players, timestamped media snapshots, source changes, incident/task creation, responsible person, due time and independent task review. Do not create a second disconnected incident store. |
| Two locally bundled clips have explicit provenance. | `owner/media/manifest.json`: `video-lobby` and `video-spill`; `owner/media/README.md`. | Lobby is a 31.04-second Pexels stock clip by Mikhail Nilov. Spill is a 10-second AI-generated training clip with a manually timed box. Neither is an actual hotel or Aquaverse recording; neither proves live detection. Preserve those labels and source details. |
| Both clips have broadly compatible encoded video tracks. | `ffprobe` on 22 December: lobby H.264, 1280×720, 25 fps, 3,674,848 bytes; spill H.264, 1920×1080, 24 fps, 2,174,753 bytes. | Container metadata passes. Full decode and browser playback are separate evidence; record their actual results in the release verification. |
| Park security currently offers a case queue, patrols and camera readiness, with no example recording player. | `aquaverse/work/experience12.mjs`, `security()`. | Add a clearly labelled sample-recording section using the two known generic clips. Describe the depicted place as illustrative indoor public space, not the actual park or a particular camera position. |
| Park video files under `guide11/videos/` are instructional recordings. | `aquaverse/guide11/media-sources.json` / `media-manifest.mjs`; security/park videos are 16/24-second H.264 guides. | Do not relabel application walkthroughs as CCTV. No park-specific operational footage was identified in this inspected inventory. |
| Park incidents already have controlled lifecycle actions. | `operations12.mjs`: create, acknowledge, assign, resolve, independently close and reopen; `experience12.mjs`: `openCase`, `caseAction`. | The sample observation should use this case record and existing follow-up assignment. Keep recording identity/timestamp attached. Do not imply that a case or task completion authorises attraction release. |

### Recording provenance retained

- Stock source: <https://www.pexels.com/video/man-and-woman-in-a-lobby-7821134/>; author Mikhail Nilov; licence: <https://www.pexels.com/license/>. Existing manifest identifies the licensed bundled derivative; no new rights claim is made.
- Synthetic source: Higgsfield Seedance 2.5, existing generation job `f71ca905-8f15-4d5e-85ac-ff760cc8ea09`. Existing provider-terms provenance is retained.
- Both manifest entries set `evidence: false` and `depictsActualHotel: false`. The training clip is synthetic; the red box is an annotation beginning at 2.5 seconds, not a detector output or confidence score.
- Private recordings are not present in this baseline. Public demonstration records remain fictional.

## Reporting baseline

| Observed capability or limitation | Evidence | Implication |
|---|---|---|
| Hotel report arithmetic is deterministic. | `core.js`, `A.stats`: sums `revenueDaily`, subtracts property and shared group overhead once, computes occupancy/ADR/RevPAR from room-night totals. | Preserve these calculations and test against underlying selected rows. Do not replace them with AI-generated numbers. |
| Hotel date controls distinguish available closed days and current operational snapshots. | `reporting.js`, `periodControls`; `management.js`, `reportPreview`. | The partial-coverage warning is useful. Work/room snapshots are current sample state, not historical state for the selected financial period. |
| Report financial labels distinguish operating surplus from net profit. | `management.js`, financial exclusions note. | Preserve financing, tax, depreciation and capital-expenditure exclusions. Meter costs remain estimates separate from booked expense. |
| The hotel report has source CSV export and source/scope text, but its headline KPI blocks do not each directly open their filtered supporting rows. | `management.js`, `reportPreview` calls `A.stat` without a drillthrough action. | The brief's metric-to-record requirement remains incomplete until actual KPI drillthrough is tested. Export alone is not direct in-context verification. |
| Reporting source wording refers to a daily ledger, while calculation reads `revenueDaily` aggregates. | `core.js` `A.stats` versus `management.js` source note. | Describe the immediate source accurately and document whether/how those aggregates reconcile to transactions; do not imply a live accounting ledger is connected. |
| Aquaverse management brief derives from `parkSummary(30)` and current shared work. | `experience11.mjs`, `managementBrief`. | It is a calculated sample brief with an explicitly fixed sample day; no live source should be implied. |
| Park department reports mostly open registers and CSV exports; Published sources are retained external links. | `experience11.mjs`, `reports`. | Published documents are separate from operational demo values. A source link is not a connector, verified refresh or scheduled report pipeline. |
| No automatic external delivery or recurring reporting scheduler was established by these inspected report renderers. | `reporting.js`, `management.js`, `experience11.mjs`; README deployment limitations. | Treat scheduled delivery, source ingestion/reconciliation and historical report revisions as unverified requirements until the supporting services and actual run evidence exist. |

## Website/documentation baseline

The homepage, product guide and current README explicitly call the records fictional and state that separately hosted dashboards use separate browser-local stores. They also disclose that live bank/payroll/camera/PMS/ticketing/advertising/CRM connections are not activated and that the public role selector is not authentication. These truthful limits must remain visible wherever the new release is still a demonstration.

The website contains release 13 screenshots, 28-second release 13 orientations, earlier labelled reference films and older versioned guides. If dashboard behaviour changes, these assets must retain their old version labels or be recaptured; they cannot be represented as screenshots/tests of release 14 without new evidence.

The homepage advertises six additional industries as future concepts. The new brief explicitly prohibits adding industries before researching their operations. These are pre-existing concept pages, not implemented industry support; the website should clearly retain that distinction and avoid expanding the claim.

`docs/ORBIT_13_Verification.md` says the earlier verification did not contact or change public deployments and tested only focused workflows. Its test counts and screenshots therefore cannot substantiate a new claim that the current public release passed all required workflows.

## Required verification for the media change

1. Both sample files decode, return the correct media type and support seeking on the served deployment.
2. Hotel landing and camera views expose working players; review and incident logging retain the original source snapshot and offset.
3. Park examples open, pause and seek; logging an observation uses the existing case queue and retains known asset identity, classification and timestamp.
4. Invalid or out-of-range offsets are rejected. No live-feed count or detection claim changes when a sample is played.
5. A linked case follows the existing permission and independent closure rules. Task assignment uses the existing workflow; case closure never changes attraction release.
6. The two example panels remain usable at a narrow mobile width, with source provenance and training labels visible.

Unverified at the time this baseline was written: public browser playback, remote HTTP range behaviour, deployed incident round-trip, mobile rendering, cross-device persistence and any actual camera or inference integration.
