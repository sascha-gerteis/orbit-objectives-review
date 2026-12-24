#!/usr/bin/env bash
# Builds all five ORBIT bundles, then publishes each to its existing Netlify project.
# Sign in with "netlify login" or set NETLIFY_AUTH_TOKEN in the environment. Never store a token in this repository.
# Publish only some views: bash scripts/publish-netlify.sh website aquaverseOwner
set -euo pipefail
cd "$(dirname "$0")/.."
declare -A sites=(
  [website]=48951d61-948b-4ba9-9f51-085955c8f32f
  [hospitalityOwner]=3752527c-852e-404a-adff-b1c2a9215c9c
  [hospitalityEmployee]=45df490b-dc56-47b5-ab18-06e466c28322
  [aquaverseOwner]=9dbae853-5ba9-499c-bcb5-3f913f721f85
  [aquaverseEmployee]=b04fcc67-3c74-4a1f-a144-5236d4c4e9a5
)
views=("$@"); [ "$#" -gt 0 ] || views=(website hospitalityOwner hospitalityEmployee aquaverseOwner aquaverseEmployee)
for v in "${views[@]}"; do [ -n "${sites[$v]:-}" ] || { echo "Unknown view: $v" >&2; exit 1; }; done
# Every bundle must build and pass its checks before any live project changes.
for v in "${views[@]}"; do node scripts/build-netlify.mjs "$v"; done
message="ORBIT $(git rev-parse --short HEAD 2>/dev/null || echo local)"
for v in "${views[@]}"; do
  # --no-build uploads the finished bundle; running outside the repository stops the CLI linking or detecting a framework.
  dir="$PWD/.netlify-bundles/$v"
  (cd "$dir" && npx --yes netlify-cli@27.33.0 deploy --prod --no-build --dir="$dir" --site="${sites[$v]}" --message="$message")
done
