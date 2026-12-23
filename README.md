# ORBIT

A presentation demo of ORBIT, a business operating system that connects company objectives to departments, people, money and daily work. Hospitality is the first complete industry. Aquaverse, a waterpark, is a second full demonstration.

**All people, results and records are fictional.** This is not a production system.

| Experience | Address |
|---|---|
| Demo switcher | https://sascha-gerteis.github.io/orbit-objectives-review/switch/ |
| Website | https://sascha-gerteis.github.io/orbit-objectives-review/ |
| Hospitality owner | https://sascha-gerteis.github.io/orbit-objectives-review/owner/ |
| Hospitality employee | https://sascha-gerteis.github.io/orbit-objectives-review/team/ |
| Aquaverse owner | https://sascha-gerteis.github.io/orbit-objectives-review/aquaverse/management.html |
| Aquaverse employee | https://sascha-gerteis.github.io/orbit-objectives-review/aquaverse/team.html |

## How the demo saves changes

There is no server. Changes are saved in the visitor's own browser and shared between the owner and employee views of the same business in that browser. **Saved in this browser** in the top strip opens an option to restore the original sample data.

`shared14/storage-scope.js` keeps this demo's browser storage separate from other sites published under the same GitHub account. It must stay the first script on every page that stores data.

## Limitations

- The source is the recovered Release 14 code base with the objectives additions. Release 21 was not available and is not included.
- Role selection is a preview. It is not sign-in and does not protect data.
- Ask ORBIT answers from the demo records. No AI service is connected.
- Automation rules are simulated. Bank, booking, payroll, camera and social media systems are not connected.
- Sample decisions, ideas, department operating plans and the Aquaverse follower baseline are illustrative and live in `assets/strategy22/demo-seed.js`.
- Some older films and guides show earlier releases and say so.

## Structure

- `index.html`: website. `switch/`: demo switcher.
- `owner/`, `team/`: hospitality. The two `app/` folders are identical apart from `build.js`, so make every change in both.
- `aquaverse/`: Aquaverse management and employee views.
- `assets/strategy22/`: objectives, budgets, decisions, workflow insights, automation, knowledge and improvements for all four dashboards.
- `docs/`: product documentation. `docs/archive/` holds notes from earlier packages; some describe a server that is not part of this repository.

All paths start with `/orbit-objectives-review/`, so the repository name must not change.

## Run locally

Serve the parent folder of this repository, then open `http://localhost:8765/orbit-objectives-review/`:

```sh
python3 -m http.server 8765 --directory ..
```
