# Hosting ORBIT 14 review

Use `docs/release14/TECHNICAL_HANDOFF.md` as the current deployment instructions. `node server14.mjs` starts the complete local shared fictional review. Static deployment alone does not run that service.

The five existing Netlify URLs remain Release 13 until separately updated and checked. This package does not consume a Netlify deployment or migrate those sites to another host.

For a hosted demonstration, configure an HTTPS Node service, persistent non-public data directory, exact allowed origins and the static `shared14/config.js` endpoint. Join the same workspace code on the separate app origins. The token-wide preview is not production authentication or business authorization.

Never publish `.orbit14-data/`, session JSON files, environment secrets, uploads from live users or local caches as static assets. The delivered source ZIP excludes runtime session data. Preserve the original Release 13 ZIP and deployment settings for rollback.
