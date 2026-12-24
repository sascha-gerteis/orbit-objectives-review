# Publishing ORBIT to Netlify

One source builds five separate static sites. Each has its own existing Netlify project and address.

| View | Address | Opens |
|---|---|---|
| `website` | https://orbit-tech.netlify.app | Public website and the Sunhaven theme park demo |
| `hospitalityOwner` | https://orbit-hospitality.netlify.app | Hotel management |
| `hospitalityEmployee` | https://orbit-hospitality-team.netlify.app | Hotel employee |
| `aquaverseOwner` | https://orbit-aquaverse-demo.netlify.app | Aquaverse management |
| `aquaverseEmployee` | https://orbit-aquaverse-team.netlify.app | Aquaverse employee |

## Publish by hand

Sign in once with `npx netlify-cli login`, then:

```sh
bash scripts/publish-netlify.sh
```

All bundles are built and checked before any live project changes. Add view names to publish only some of them, for example `bash scripts/publish-netlify.sh website`.

To build without publishing, run `node scripts/build-netlify.mjs all`. The output is in `.netlify-bundles/`.

## Publish from GitHub

`.github/workflows/netlify.yml` runs the tests, builds all five bundles and publishes them on every push to `main`. Add a Netlify personal access token as the repository secret `NETLIFY_AUTH_TOKEN` to switch publishing on. Never commit a token.

## How the bundles are made

- `scripts/build-netlify.mjs` copies only what each view needs, writes its redirects and headers, and removes unused media.
- `scripts/build-park-demo.mjs` generates the public theme park demo, Sunhaven Adventure Park, from the Aquaverse application. It replaces the names, places, people and images. Improve `aquaverse/` and the public demo follows.
- The build stops if any client name appears in the public website or hospitality bundles.
- Paths keep the `/orbit-objectives-review/` prefix. Each site's root forwards to its own dashboard.

## Limits

- All records are fictional. Changes are saved in the visitor's browser, separately for each address, so the owner and employee sites do not share data with each other. Use the Management and Employee switch inside one hospitality or Sunhaven demo to see both sides of the same task.
- Nothing here is sign-in. The Aquaverse addresses are not linked from the website, but anyone with the link can open them.
