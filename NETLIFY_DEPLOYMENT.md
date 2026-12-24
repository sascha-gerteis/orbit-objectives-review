# Publish the five ORBIT review experiences
The existing GitHub Pages source uses /orbit-objectives-review paths. The build creates separate static Netlify bundles with that prefix preserved and an entry redirect at each root. Public marketing pages have no links to the client-specific park dashboard; the website bundle excludes its application folder. Theme parks shows a fictional Sunhaven example using the existing generic park concept and a browser-local sample task workflow. Dedicated Aquaverse management and employee apps retain the original full functionality and their own entry URLs.

From a terminal with Node.js and authenticated Netlify CLI:
```sh
bash scripts/publish-netlify.sh
```
The script builds each target before making any production change, and deploys to the five existing project IDs. Verify the root and the canonical prefixed route, mobile/desktop layouts, department goals and task flows for each site after publication.

Website: https://orbit-tech.netlify.app/
Hospitality owner: https://orbit-hospitality.netlify.app/
Hospitality employee: https://orbit-hospitality-team.netlify.app/
Aquaverse owner: https://orbit-aquaverse-demo.netlify.app/
Aquaverse employee: https://orbit-aquaverse-team.netlify.app/

Browser-local records are origin-scoped. The same-origin hotel role switch can share data; separate hostnames do not share browser storage. These are fictional demos, not live control systems or employee authentication. Removing links is not access control. This build is based on the existing GitHub Pages review repository (Release 14 plus objectives), not the unavailable Release 21 source. Full browser testing and Netlify deployment are required before claiming a release is live.
