#!/usr/bin/env bash
# Send the private parts to the site: the weekly reports and the coach's questions for the check-in form. Both need the PIN to read.
set -uo pipefail
source "$(dirname "$0")/env.sh"; KEY=$(tr -d '[:space:]' < "$SEC/coach_admin_key.txt"); U=$(site); rc=0
put() { printf 'header = "Authorization: Bearer %s"\n' "$KEY" | curl -sf -m 30 -K - -X PUT -H "content-type: application/json" --data-binary "@$2" "$U/api/$1" && echo " <- $1" || { echo "failed: $1"; rc=1; }; }
[ -s "$T/dashboard/reports.json" ] && put reports "$T/dashboard/reports.json"
if [ -s "$T/plans/questions.json" ]; then
  W=$("$PY" -c "import json,sys; q=json.load(open(sys.argv[1],encoding='utf-8')); open(sys.argv[2],'w',encoding='utf-8').write(json.dumps(q.get('now',[]),ensure_ascii=False)); print(q.get('week') or '')" "$T/plans/questions.json" "$T/plans/.questions_now.json" | tr -d '\r') && [ -n "$W" ] && put "questions/$W" "$T/plans/.questions_now.json"
fi
exit $rc
