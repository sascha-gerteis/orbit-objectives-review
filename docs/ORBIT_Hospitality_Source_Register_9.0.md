# ORBIT Hospitality 9.0 - Source and Media Register

Prepared 20 December 2026, Asia/Bangkok. This register supports the buyer guide, overview and practical handover. The release's operating snapshot is **17 December 2026** and its closed financial data ends **16 December 2026**. All hotel, staff, performance and work examples are fictional demonstration records.

## Product facts and release references

Paths below identify the original version 9 release archive used to prepare these documents. They are provenance references, not hosted navigation links. In compact PDF footnotes, a path without the `dashboard/` prefix refers to that original release folder. The online demos preserve the corresponding public interface assets under `owner/` and `team/`; the shared service is a separate deployment.

| Subject | Current release source | How it is used |
| --- | --- | --- |
| Two experiences and release boundaries | `dashboard/README.md`, `dashboard/RELEASE_NOTES.md` | Proposition, five owner destinations, four team destinations, local and shared behavior. |
| Owner navigation and reporting meaning | `dashboard/app/v9_owner.js` | Exact labels, hotel scope, reporting periods and property/group overhead distinction. |
| Staff navigation and department coverage | `dashboard/app/v9_staff.js`, `dashboard/app/staff.js` | The four primary routes, all 12 department registers, direct tools, next-seven-days schedule and team views. |
| Department work tools | `dashboard/app/v8_operations_model.js`, `dashboard/app/v8_operations.js`, `dashboard/app/v8_marketing.js` | Retained tool behavior behind the current v9 interface. Internal filenames retain their engine version. |
| Quotation behavior | `dashboard/app/v9_staff.js`, `dashboard/ACCEPTANCE_REPORT.md` | Page-session draft, preview, decimal calculation, HTML download and browser print route. No claim of CRM persistence or external delivery. |
| Task, reflection and review journey | `dashboard/verification/9.0/staff_task_journey_results.json`, `dashboard/verification/9.0/STAFF_QA.md` | The actual local UI journey through Start, checks, result/reflection, independent acceptance and reload. |
| Page-specific help | `dashboard/media/help/catalog.json`, `dashboard/media/help/README.md`, `dashboard/verification/9.0/HELP_QA.md` | 71 contexts, written English/Thai steps, real 18-second recordings, three chapters and local caption assets. |
| Optional shared service | `dashboard/server/README.md` | Named accounts, shared native records, preserved source snapshots, startup and deployment responsibilities. |
| Room, food and event examples | `dashboard/PROCEDURE_CATALOG.md`, `dashboard/server/README.md`, retained operational tool model | Illustrative journeys, authority, evidence, room release and stock controls. The procedure catalog carries its earlier version history; it is not presented as newly written v9 content. |
| Measured release checks | `dashboard/ACCEPTANCE_REPORT.md`, `dashboard/verification/9.0/` | Scope of current verification. The buyer documents do not portray these checks as proof of real-hotel business outcomes or deployment certification. |

The pilot phases, suggested acceptance criteria and commercial scoping questions are recommendations for evaluating this implementation. They are not delivery commitments, completed customer implementations or return-on-investment claims.

## Screenshots used

The copied source bytes are unchanged. PDF frames may crop a screenshot to emphasize a relevant area; figures and controls are not redrawn or replaced. The HTML and Markdown reading editions show the source image.

| Documentation asset | Original release/workspace source | Use |
| --- | --- | --- |
| `assets/owner-overview.png` | Current v9 QA capture `work-tools/owner-1440-nav-Overview.png` | Cover, owner navigation and overview brochure. The capture includes actual UI and fictional financial figures. |
| `assets/team-today-guide.jpg` | `dashboard/media/help/staff-today.jpg` | Final Today task title and the current captioned guide presentation. |
| `assets/sales-desk-guide.jpg` | `dashboard/media/help/staff-department-commercial.jpg` | The final sales workspace and corrected guide wording. |
| `assets/owner-help.png` | Current v9 QA capture `work-tools/help-desktop.png` | Read guide dialog for Owner overview. |

Earlier staff screenshots containing the superseded generic commercial task title or older guide wording were deliberately excluded from the delivered documents.

## Media and typography credits

- The source UI photographs and models are packaged reference media. They do not assert that the fictional hotels, staff or systems exist, and they do not depict evidence of a real incident.
- The sales reference photograph visible in the commercial guide is by **Ambre Estève**, [Business partners shaking hands](https://unsplash.com/photos/business-partners-shake-hands-making-a-deal-6-iunIrJtbQ), under the [Unsplash License](https://unsplash.com/license). It appears inside the unchanged v9 guide poster.
- Full inherited media credits and license links are retained in `assets/PHOTO_CREDITS.md` and `assets/ORIGINAL_MEDIA_CREDITS.md`, and in the dashboard media attribution files.
- Document typography uses **Inter** and **Manrope**. The supplied font files retain their SIL Open Font License notices in `assets/FONT_LICENSE_INTER.txt` and `assets/FONT_LICENSE_MANROPE.txt`.

## Editable deliverables

Each PDF has an accompanying `.html` reading edition and `.md` source. The reading editions contain the same buyer-facing text in a fluid layout; they are not a promise of pixel-identical browser printing. The publication layout is reproducible with `source/build_documents.py`, which uses local assets and ReportLab. It makes no network requests and changes no dashboard records.

The hosted HTML and Markdown editions use the adjacent `assets/` folder. Open the [ORBIT website](../), [Owner demo](../owner/), [Team demo](../team/#/azure/staff?staff=person-0158&tab=today) or [Read & Watch library](../website/help.html) directly in the browser.
