#!/usr/bin/env bash
# Put the coach in the cloud online. Cloudflare runs this after every push to the branch that is connected (docs/cloud.md); by hand: D1_ID=… bash app/tools/deploy_cloud.sh
# DEMO=1 fills an empty database with the invented athlete, to try it out. Never set it on a database with your own data.
set -euo pipefail
cd "$(dirname "$0")/../.."; PY=$(command -v python3 || command -v python); : "${D1_ID:?D1_ID is missing: the id of the database}"; export D1_NAME="${D1_NAME:-coach}" WRANGLER_SEND_METRICS=false WRANGLER_HIDE_BANNER=true
# The 3D exercises are on a branch of their own (moves-data, 170 MB), so the code stays small. No such branch: a dashboard without them
B=$(git ls-remote --heads origin moves-data)   # no answer from GitHub stops here: what is online stays as it is
if [ -n "$B" ]; then
  MOVES=$(mktemp -d); export MOVES; git fetch -q --depth 1 origin moves-data; git archive FETCH_HEAD | tar -x -C "$MOVES"; echo "3D exercises ready"
else echo "no branch moves-data: without 3D exercises"; fi
"$PY" app/tools/build_cloud.py
WR="npx --yes wrangler@4"; C=app/web/dist/wrangler.toml
$WR d1 execute "$D1_NAME" --remote -y -c $C --file app/web/schema.sql >/dev/null; echo "tables ready"
if [ "${DEMO:-}" = 1 ]; then
  n=$($WR d1 execute "$D1_NAME" --remote -y -c $C --json --command "SELECT (SELECT COUNT(*) FROM docs)+(SELECT COUNT(*) FROM activities) n" | "$PY" -c "import json,sys; print(json.load(sys.stdin)[0]['results'][0]['n'])")
  if [ "$n" = 0 ]; then
    d=$(mktemp -d); PYTHONPATH=demo "$PY" -c "import make_demo; make_demo.make('$d/t')"; COACH_ROOT="$d/t" "$PY" app/tools/to_cloud.py "$d/demo.sql" --snapshot "$d/t/snapshot"
    $WR d1 execute "$D1_NAME" --remote -y -c $C --file "$d/demo.sql" >/dev/null; echo "invented athlete ready"
  fi
fi
$WR deploy -c $C
