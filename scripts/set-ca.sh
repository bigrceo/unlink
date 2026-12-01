#!/bin/sh
# Usage: scripts/set-ca.sh 0x<CA> [montra-url] — writes the CA in brand.js, redeploys, commits and pushes.
set -e; cd "$(dirname "$0")/.."
echo "$1" | grep -Eq '^0x[0-9a-fA-F]{40}$' || { echo "bad CA"; exit 1; }
sed -i '' "s#ca:'[^']*'#ca:'$1'#" public/brand.js
[ -n "$2" ] && sed -i '' "s#montra:'[^']*'#montra:'$2'#" public/brand.js
npx --yes wrangler deploy
git commit -am "Set token CA" && git push && scripts/publish-pages.sh
