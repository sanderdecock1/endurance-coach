#!/usr/bin/env bash
# Copy the app from web_next/public to web/public, the folder that is published. Every file address gets a stamp of its content on the way (stamp.py).
# deploy_web.sh runs this and then adds the data files.
set -euo pipefail
source "$(dirname "$0")/../../tools/env.sh"; N="$T/web_next"; ST="$N/.stamped"; OUT="$T/web/public"
rm -rf "$ST"; cp -r "$N/public" "$ST"; "$PY" "$N/tools/stamp.py" "$ST"; mkdir -p "$OUT/fonts" "$OUT/lib"; cd "$ST"
for f in *.css *.js *.webp *.json _headers *.html; do case $f in data.js|pmc.js|reports.js|leaderboard.js|season.js) ;; *) cp "$f" "$OUT/$f";; esac; done
cp fonts/* "$OUT/fonts/"; cp lib/* "$OUT/lib/"; echo "copied to web/public"
