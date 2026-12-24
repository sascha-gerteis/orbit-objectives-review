#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
# Run from an authenticated Netlify CLI environment; never store a token in this repo.
views=(website hospitalityOwner hospitalityEmployee aquaverseOwner aquaverseEmployee)
sites=(48951d61-948b-4ba9-9f51-085955c8f32f 3752527c-852e-404a-adff-b1c2a9215c9c 45df490b-dc56-47b5-ab18-06e466c28322 9dbae853-5ba9-499c-bcb5-3f913f721f85 b04fcc67-3c74-4a1f-a144-5236d4c4e9a5)
# Build all targets before modifying any live project.
for v in "${views[@]}"; do node scripts/build-netlify.mjs "$v"; done
for i in "${!views[@]}"; do
  npx --yes netlify-cli deploy --prod --dir=".netlify-bundles/${views[$i]}" --site="${sites[$i]}" --message="ORBIT compact objectives and separated public navigation"
done
