#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
REPO=orbit-objectives-review
command -v gh >/dev/null || { echo 'Install GitHub CLI from https://cli.github.com/ and authenticate with gh auth login first.'; exit 1; }
command -v git >/dev/null || { echo 'Git is required.'; exit 1; }
gh auth status >/dev/null
OWNER=$(gh api user --jq .login)
if gh repo view "$OWNER/$REPO" >/dev/null 2>&1; then
  echo "The repository $OWNER/$REPO already exists. Stopping to avoid overwriting it."
  exit 1
fi
# This package is an explicitly fictional review, not a production or live-data deployment.
# GitHub Pages is public for the new repository. Existing repositories are not changed.
git init -b main
git add -A
git commit -m "ORBIT objectives review: four connected demo dashboards"
gh repo create "$OWNER/$REPO" --public --source . --remote origin --push
# Publish the branch as a static GitHub Pages site. No Netlify or serverless functions.
gh api --method POST "repos/$OWNER/$REPO/pages" -f 'source[branch]=main' -f 'source[path]=/' >/dev/null
BASE="https://$OWNER.github.io/$REPO"
printf '\nGitHub Pages setup submitted. Verify the deployment is built before sharing these addresses:\n'
printf '%s\n' "$BASE/" "$BASE/owner/" "$BASE/team/" "$BASE/aquaverse/management.html" "$BASE/aquaverse/team.html"
printf '\nPages status: gh api repos/%s/%s/pages\n' "$OWNER" "$REPO"
