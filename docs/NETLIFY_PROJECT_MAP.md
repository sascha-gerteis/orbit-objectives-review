# ORBIT 13 — configured Netlify projects

The five project names below are the names supplied for this release. Every package has the same destination configuration. There is no need to type the addresses into the settings page before uploading.

| Experience | Netlify project | Public address | Package |
| --- | --- | --- | --- |
| Website | `orbit-tech` | https://orbit-tech.netlify.app/ | `ORBIT_13_Website.zip` |
| Hotel management | `orbit-hospitality` | https://orbit-hospitality.netlify.app/ | `ORBIT_13_Hotel_Management.zip` |
| Hotel employee | `orbit-hospitality-team` | https://orbit-hospitality-team.netlify.app/ | `ORBIT_13_Hotel_Employee.zip` |
| Aquaverse management | `orbit-aquaverse-demo` | https://orbit-aquaverse-demo.netlify.app/ | `ORBIT_13_Aquaverse_Management.zip` |
| Aquaverse employee | `orbit-aquaverse-team` | https://orbit-aquaverse-team.netlify.app/ | `ORBIT_13_Aquaverse_Employee.zip` |

## Upload once to each matching project

1. Extract each ZIP completely.
2. Upload the folder containing `index.html` to the matching Netlify project in the table. Keep all its subfolders.
3. Create `orbit-aquaverse-demo` and `orbit-aquaverse-team` with exactly those names, then upload their matching packages.
4. Upload the website package to `orbit-tech` after the dashboard deployments are ready, so visitors can follow every link immediately.

The packages are already linked. Creating a project name alone does not publish its dashboard; the corresponding package must also be uploaded. Existing public pages change only when their hosted files are replaced. This delivery did not publish to Netlify.

## Move between the five experiences

The website's four dashboard buttons open their corresponding projects. The dashboard workspace selector links to the website and all four dashboards. Included guides return to the correct dashboard. Deep links preserve the destination page, selected person, tab, query and hash.

All five public addresses are stored in `orbit-links.js`. Each package's `orbit-package.js` identifies that package; keep it with its original dashboard. If you rename a Netlify project later, update its URL in all five copies, or use `/hosting-links.html` to generate the updated configuration.

## Preview without hosting

Windows: extract the package and open `START_ORBIT_PREVIEW.cmd`. It uses an installed Node.js or Python 3 runtime. Mac/Linux: run `node preview.mjs` or `python3 preview.py` from the extracted folder. Open `http://127.0.0.1:8765/`.

On localhost, links to applications included in that package stay local. The website package includes all four applications, so it can be reviewed without publishing. A standalone package contains only its selected dashboard; links to other experiences use their configured public addresses.

## Navigation and shared data

These addresses connect navigation. Separately hosted dashboards have separate browser-local demo records. Linking them does not create a shared database or sign-in. Owner and employee views share local demo changes only when opened at the same protocol, hostname and port in the same browser profile. Real multi-device synchronization requires authenticated accounts and a shared backend.

## Ask ORBIT

Supported questions use the current fictional demo records and do not need an API key. The optional broader AI service requires server deployment and credentials. See `AI_SETUP_13.md`. Uploading static files does not connect live HR, payroll, cameras, ticketing, hotel systems or an AI provider.

## Verification

Routing tests cover all five source packages and destinations, deep links, repeated rewriting, standalone guide returns, localhost previews and root redirects. The verified destination map is included in `docs/NETLIFY_PROJECT_MAP.md`. These are configured targets, not a claim that the two planned Aquaverse sites are already live.
