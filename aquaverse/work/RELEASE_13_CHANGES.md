# Aquaverse release 13 — top questions and usable Ask ORBIT

## Changed

- Owner Today begins with its heading, a visible question input, and direct Employees / Org chart / Tasks / Approvals / Security / Revenue and forecast shortcuts.
- Leave today, on-duty staff, FOC used and monthly service charge are the first four metric cards. Outstanding work, incidents, named cover and decisions follow.
- All essential cards render at full opacity immediately; they do not depend on an entrance animation.
- The park visualization remains available below decisions and operational results.
- Employee Today has direct task, tools, schedule, help, issue and finish-my-day actions, plus a visible question input and its existing personal benefits.
- Ask ORBIT accepts typed questions and native Enter/submit. It returns actual current demo values, named records and supporting routes, including updated FOC redemptions, cost, service-charge allocation and payments, leave intervals, coverage, attendance, tasks, approvals, incidents, named employees, finance scenarios and commercial records.
- Questions denied by role never invoke a remote fallback. Employee financial and leave answers use authorized records. The optional remote context includes no staff directory, salary register, private coworker records or incident narratives.
- Unsupported questions remain explicit about missing knowledge. The optional live-AI client supplied by the release owner can answer broader questions only when configured. It is not silently activated.
- Finance planning now exports one read-only snapshot function used by both its UI and the assistant; saved scenario, cash and capital assumptions therefore stay aligned.

## Key files

- `work/assistant13.mjs`: read-only question engine and bounded optional remote context.
- `work/experience12.mjs`: retained complete operating experience, new home structure and question UI.
- `work/experience13.css`: immediate essentials, readable input and responsive layout.
- `work/finance11.mjs`: shared `financeSnapshot13` export; existing financial behavior and authorization retained.
- Management/team top-level HTML and work wrappers: CSS and optional AI configuration/client script includes.

## Verification

`verification13.json` contains raw receipts for:

- 28 assistant and essential-navigation checks, including live local-state FOC mutation, exact period/pool values, private-data denial, current role work scope, exact approval queue totals and safe optional AI context.
- 12 park-benefit eligibility and historical-preservation checks.
- 21 existing owner/employee render checks.
- 24 financial model/UI regression checks.

All 85 pass. The old finance input test lacked an actor after the release-12 permission gate was added; the test fixture now supplies its intended authorized Finance actor. The production permission gate was preserved.

Root release QA performs the actual desktop/mobile browser walkthrough and final hosting package checks. No deployment was performed by this workstream.

## Routes

- Owner: `/aquaverse/management.html#Today`
- Employee: `/aquaverse/team.html#Today`
- Leave: `/aquaverse/management.html?panel=leave#People`
- Organization: `/aquaverse/management.html?panel=org#People`
- Staff FOC: `/aquaverse/management.html?panel=foc#Money`
- Service charge: `/aquaverse/management.html?panel=service-charge#Money`

Preserve these application paths in independent hosting packages and redirect the package root to the relevant entry; the app uses these pathnames to distinguish management and employee mode.

## Honest limits

The default assistant computes answers from fictional records, using supported question intent matching. It is not an unrestricted language model or a live company-data connection. Optional live AI requires the separately supplied server configuration. Separate hosting origins do not share browser-local demo data. No AI answer performs an approval, payment, message send or attraction safety release.

## Final QA corrections

- The Aquaverse owner representative (Narin, `mgr`) is a non-employee governance profile. New sample service-charge periods keep that profile at zero eligible hours/points, so 125 workers receive positive eligible units; the full distributable pool remains THB 314,000 and allocations reconcile to the cent.
- `shared12/financial-model.mjs` includes a narrowly scoped Aquaverse correction. Only untouched sample draft periods with no edits, approval, lock, payment or history are migrated. Existing approved, locked, partially paid and paid periods keep all 126 historical allocations unchanged. Hotel seeds are unaffected.
- New FOC requests cannot select the non-employee owner representative. Existing FOC history is preserved.
- Requests for a different unsupported period or date are answered explicitly; a previous-month question is not silently answered with the December pool.
- Mobile essential/action labels are at least 14px with minimum 48px shortcut targets. Essential metadata is at least 12px, and important labels no longer shrink to 10–11px.
