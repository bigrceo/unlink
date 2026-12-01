#!/bin/sh
# Mirror public/ to GitHub Pages (https://bigrceo.github.io/unlink/) with relative paths. No Cloudflare involved.
set -e; cd "$(dirname "$0")/.."
D=$(mktemp -d); cp -R public/. "$D"/; cd "$D"
python3 - <<'PY'
import re,glob
for f in glob.glob('*.html')+glob.glob('*.js'):
    s=open(f).read(); s=re.sub(r'(href|src)="/(?!/)',r'\1="./',s)
    s=s.replace('from "/','from "./').replace('import("/','import("./').replace('"/zk/','"./zk/'); open(f,'w').write(s)
PY
touch .nojekyll; git init -q; git checkout -q -b gh-pages; git add -A; git commit -qm "GitHub Pages mirror"
git push -q -f https://github.com/bigrceo/unlink.git gh-pages
