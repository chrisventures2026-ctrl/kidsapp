#!/usr/bin/env bash
# Publishes the built app (app/dist) to the gh-pages branch, which GitHub Pages serves at
# https://chrisventures2026-ctrl.github.io/kidsapp/
#
#   cd app && npm test && npm run build && scripts/deploy-pages.sh
#
# The branch holds only the built files, one commit per deploy (no history). The voice files are the same blobs as in
# main, so a deploy uploads only what changed.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f dist/index.html ] || { echo "No dist/ build: run npm run build first" >&2; exit 1; }
touch dist/.nojekyll # serve the files as they are (no Jekyll step)

export GIT_INDEX_FILE
GIT_INDEX_FILE="$(mktemp -d)/index"
git --work-tree=dist add -A .
tree=$(git write-tree)
commit=$(git commit-tree "$tree" -m "Deploy $(git rev-parse --short HEAD) to GitHub Pages")
git push -f origin "$commit:refs/heads/gh-pages"
echo "Deployed $(git rev-parse --short HEAD): https://chrisventures2026-ctrl.github.io/kidsapp/"
