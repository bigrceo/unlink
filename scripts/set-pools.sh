#!/bin/sh
# Usage: scripts/set-pools.sh <pool1> <pool10> <pool100> <fromBlock> — writes the deployed pools in brand.js.
set -e; cd "$(dirname "$0")/.."
python3 - "$@" <<'PY'
import sys,re;a=sys.argv[1:];p='public/brand.js';s=open(p).read()
for h,ad in zip((1,10,100),a[:3]): s=re.sub(r"\{hype:%d,address:'[^']*',fromBlock:\d+\}"%h,"{hype:%d,address:'%s',fromBlock:%s}"%(h,ad,a[3]),s)
open(p,'w').write(s)
PY
grep -n "hype:" public/brand.js
