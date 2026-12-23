# ORBIT objectives review - GitHub Pages handoff

This is the recovered **Release 14 + objectives** review suite, not the newer Release 21 dashboards. It includes the four interactive management/employee workspaces and the restored website. Nothing was published from this session. The existing Netlify and private review deployments were not altered.

This static review is intended for fictional demonstration data only. Browser-local records are shared between the relevant owner and employee pages on the same origin and browser, not across users or devices. Optional server and live AI connections are disabled. The old server-only packages and test fixtures were excluded from this Pages export.

## Publish as a separate GitHub Pages site

The package is configured for a new repository named **orbit-objectives-review**. Keep that exact name because the asset paths are configured for its GitHub Pages subdirectory. Extract the package, enter its folder, and use the included script in an authenticated terminal with Git and GitHub CLI installed:

```sh
bash PUBLISH_TO_GITHUB.sh
```

The script creates a public repository on the authenticated GitHub account, pushes the review files, and requests branch-based GitHub Pages publishing. It refuses to overwrite a repository with the same name. Only run it when you intend to publish these demo files publicly. No Netlify commands are used. If Pages setup fails after the push, enable Pages in the new repository settings with source `main` and folder `/ (root)`; do not create a second repo. Wait for a successful Pages deployment before treating the URL as live.

For the verified GitHub account `sascha-gerteis`, the intended URLs after successful publication are:

- Website: https://sascha-gerteis.github.io/orbit-objectives-review/
- Hotel management: https://sascha-gerteis.github.io/orbit-objectives-review/owner/
- Hotel employee: https://sascha-gerteis.github.io/orbit-objectives-review/team/
- Aquaverse management: https://sascha-gerteis.github.io/orbit-objectives-review/aquaverse/management.html
- Aquaverse employee: https://sascha-gerteis.github.io/orbit-objectives-review/aquaverse/team.html

These addresses are **not verified live**; no new repository or Pages deployment was created from this session.

## Verification performed

Static HTML references: 296 local resources/links across the five entry pages, zero missing on disk. The revised deployment router and connected navigation scripts pass Node.js syntax checks. Root-relative site assets and links were adjusted to the Pages project prefix. No files exceed GitHub's 100 MB regular Git file limit. Local HTTP browser navigation was blocked by this session's browser restrictions, so visual and full interaction testing remains outstanding. The Git remote was unreachable; no upload was performed. This export is not a certified production build.
