# ORBIT 13 — Release verification

Verified on 21 December 2026, Asia/Bangkok.

## What is delivered

Five independent hosting packages: the complete website, hotel management, hotel employee, Aquaverse management, and Aquaverse employee. The website contains all four updated demos. Each standalone package opens its selected dashboard from the root and includes its assets, help, media, local preview launcher, and optional AI function source.

## What changed

Owner priorities appear first: leave, staff FOC, service charge, employees, organization, tasks, security, and finance. Each Today page has a visible, editable Ask ORBIT box. Employee Today pages lead to personal work, schedule, tools, help, and shift updates. Sales tools stay within the employee's department workspace.

Website links open this release. The five supplied Netlify project addresses are preconfigured; hosting-links.html supports later address changes. Four current captioned screen orientations now explain the updated home screens and Ask ORBIT. Specialized earlier financial and department recordings remain clearly labeled as references.

## Automated verification

| Area | Checks passed |
|---|---:|
| Hotel assistant and essentials | 23 |
| Park assistant, benefit eligibility, rendering, and finance | 85 |
| Optional AI client and server, using a mock provider | 31 |
| Hosting-link resolution | 18 |
| Standalone root-entry scripts | 16 |
| Configured Netlify destinations, deep links, guide returns, and local previews | 250 |

These are focused checks of the changed functionality, not a claim that every possible interaction has been tested. No paid or live AI provider call was made.

## Browser verification

Each standalone package was run alone. Its root URL opened the correct application and role. Help, guide return links, and destination configuration were checked.

Typed questions were submitted with Enter in all four dashboards. Owner answers contain named source records. Personal statements stay scoped within the employee view.

- Hotel FOC reconciles with Today: THB 4,500 reference value, THB 1,620 estimated cost, and 9 used units.
- Aquaverse FOC reconciles at THB 2,070 reference value, THB 285 estimated cost, and 3 used units.
- New Aquaverse sample service-charge periods allocate THB 314,000 across 125 eligible employees. The owner representative is excluded from new staff allocations. Edited or approved historical periods are preserved.
- Starting Mali's task in the employee view was reflected as “In progress” in management without entering the work twice.
- Hotel leave and organization shortcuts opened their named records and reporting lines. The park Security shortcut opened cases, patrols, and camera readiness.
- All four Today pages and the website were inspected at desktop width and in a 360-pixel browser frame. The checked views had no horizontal overflow. No physical-device test is claimed.
- Current video playback, pause, and chapter seeking were checked. The four new clips are 28 seconds, H.264, 1080p, with captions and no narration.
- The website's current screenshots match the approved dashboard captures. No loaded homepage images were reported broken.
- Written guide steps were checked after removing duplicate numbering.

The packager checks archive integrity, unique and safe archive paths, required root files, and local HTML references. The complete website also contains browser screenshots and JSON verification receipts under `verification/release13/`.

## Connected Netlify project update

All five packages now contain the same exact destination map: orbit-tech, orbit-hospitality, orbit-hospitality-team, orbit-aquaverse-demo, and orbit-aquaverse-team. See `NETLIFY_PROJECT_MAP.md` for the package mapping and upload order. Public deployments were not contacted or changed in this verification.

The shared dashboard navigation includes Website, the companion management or employee view, and an All demos menu containing all five destinations. Canonical application paths are retained so a second link rewrite cannot mistake a dashboard root for the website. Query strings and page hashes are preserved. The complete website package stays local when previewed on localhost.

The final source passed 250 routing checks with no failures. In the browser, website → hotel management → hotel employee → website and website → Aquaverse management → Aquaverse employee opened the expected routes. The five-destination menu was opened and inspected. At a 360-pixel preview width, the Aquaverse management and hotel employee pages both reported a 345-pixel body and scroll width, with no horizontal overflow. The park's existing Tasks, Approvals, and Security controls remained visible above the workspace links. A desktop screenshot of the expanded menu was captured.

## Scope of the working demo

The records are fictional. Supported record questions work without an API key. Broad live AI requires server configuration, credentials, and deployment. Instructions are included in `AI_SETUP_13.md` and `docs/AI_SETUP_13.html`.

Management and employee views share local records only at the same origin in the same browser profile. Different hosting addresses do not synchronize. A real multi-user installation requires authenticated accounts, a shared backend, and verified system integrations. The role selector demonstrates role views; it is not production authentication. No live HR, PMS, POS, payroll, bank, camera, or accounting feed is connected.

No public deployment was performed for this delivery. Your existing published website changes only after you replace its hosted files.
