#!/usr/bin/env bash
# The automatic Sunday check-in. The tasks of install_tasks.py run it on Sunday:
#   18:00  sunday_checkin.sh remind     push to the phone when the form is still empty
#   20:00  sunday_checkin.sh plan       read the form + Garmin, plan the week, put it on Garmin and the site
# Also by hand:
#   sunday_checkin.sh plan --dry [--week <monday>] [--form <monday>]   (--form: use the form of that week, to try things) propose and check only: nothing goes to Garmin, the plan or the site
#   sunday_checkin.sh plan --if-needed               only when this week has no plan yet, or the form was saved after it (the Monday report does this)
# Claude only writes a proposal. tools/coachweek.py holds the limits and makes the changes.
set -uo pipefail
source "$(dirname "$0")/env.sh"; P="$T/proposals"
MODE="${1:-plan}"; shift || true; DRY=""; IFN=""; MON=""
while [ $# -gt 0 ]; do case $1 in --dry) DRY=1;; --if-needed) IFN=1;; --week) MON=$2; shift;; --form) export COACH_FORM_WEEK=$2; shift;; esac; shift; done
[ -n "$DRY" ] || unset COACH_FORM_WEEK
# Sunday plans the week that starts tomorrow; any other day the week that is running
[ -n "$MON" ] || MON=$([ "$(date +%u)" = 7 ] && date -d "+1 day" +%F || date -d "-$(( $(date +%u) - 1 )) days" +%F)
mkdir -p "$P/logs"; LOG="$P/logs/$MON${DRY:+_dry}.log"; exec > >(tee -a "$LOG") 2>&1
echo "=== check-in $MODE${DRY:+ (dry run)} for the week of $MON ($(date '+%F %T')) ==="
eval "$(declare -f push | sed "1s/push/send/")"; push() { [ -n "$DRY" ] && { echo "push (not sent): $1 | $2"; return; }; send "$@"; }
fail() { echo "STOPPED: $1"; push "Check-in failed" "$1 Your plan stays as it was." warning "#week-$MON"; exit 1; }
source "$T/tools/claude_login.sh"

fetch() { printf 'header = "Authorization: Bearer %s"\n' "$(tr -d '[:space:]' < "$T/secrets/coach_admin_key.txt")" | curl -sf -m 40 --retry 3 --retry-delay 10 -K - "https://coach.$(tr -d '[:space:]' < "$T/tools/workers_subdomain.txt").workers.dev/api/export?since=$(date -d "$MON -28 days" +%F)" > "$P/${MON}_export.json"; }
form_at() { "$PY" -c "import json,sys; e=json.load(open(sys.argv[1],encoding='utf-8')); print(next((c['updated_at'] for c in e['checkins'] if c['week']==sys.argv[2] and set(c)-{'week','updated_at'}),''))" "$P/${MON}_export.json" "$(date -d "$MON -7 days" +%F)" | tr -d '\r'; }

if [ "$MODE" = remind ]; then
  [ "$(date +%u)" = 7 ] || { echo "not Sunday any more, no reminder"; exit 0; }   # a missed task can start late
  fetch || { echo "site not reachable, no reminder"; exit 1; }
  [ -n "$(form_at)" ] && echo "form is filled in, no reminder needed" || push "Check-in time" "Fill in the form before 20:00, then your coach plans the week." memo "#checkin"
  exit 0
fi

# one run at a time; the Monday report waits here too
LOCK="$P/.lock"; for i in $(seq 1 90); do mkdir "$LOCK" 2>/dev/null && break; [ -n "$(find "$LOCK" -maxdepth 0 -mmin +60 2>/dev/null)" ] && rmdir "$LOCK" 2>/dev/null; [ "$i" = 90 ] && fail "Another run is still busy."; sleep 20; done
trap 'rmdir "$LOCK" 2>/dev/null' EXIT

fetch || fail "The site could not be read."
if [ -n "$IFN" ] && [ -s "$P/${MON}_applied.json" ]; then
  A=$("$PY" -c "import json,sys; print(json.load(open(sys.argv[1],encoding='utf-8')).get('form_at') or '')" "$P/${MON}_applied.json" | tr -d '\r')
  [ "$(form_at)" = "$A" ] && { echo "the plan already uses the latest form"; exit 0; }
  echo "the form changed after the last run, planning again"
fi
"$GPY" "$T/tools/coachweek.py" context "$MON" || fail "The facts for the week could not be collected."

G=mcp__garmin__; TOOLS="Read Glob Grep Skill"
for t in get_activities_by_date get_activity get_activity_splits get_activity_hr_in_timezones get_activity_power_in_timezones get_activity_weather get_hrv_trend get_sleep_summary_range \
  get_rhr_day get_training_readiness get_training_status get_training_load_balance get_scheduled_workouts get_workout_by_id get_cycling_ftp get_lactate_threshold; do TOOLS="$TOOLS $G$t"; done
rm -f "$P/$MON.json"; SID=$("$PY" -c "import uuid; print(uuid.uuid4())" | tr -d '\r'); PROMPT=$("$PY" "$T/tools/settings.py" fill "$T/tools/sunday_checkin_prompt.md" WEEK="$MON" TODAY="$(date +%F)" LAST_MON="$(date -d "$MON -7 days" +%F)" LAST_SUN="$(date -d "$MON -1 day" +%F)" | tr -d "\r")
mkdir -p "$T/work"; cd "$T/work" || exit 1
think() { timeout 1500 claude -p "$@" --permission-mode dontAsk --allowedTools $TOOLS "Edit(~/.training/proposals/$MON.json)" --disallowedTools "Read(~/.training/secrets/**)" --max-turns 80; echo "claude exit: $?"; }
think "$PROMPT" --session-id "$SID"
[ -s "$P/$MON.json" ] || fail "Claude gave no plan. Its sign-in may have ended."
if ! OUT=$("$GPY" "$T/tools/coachweek.py" check "$MON" 2>&1); then
  echo "first proposal does not pass:"; echo "$OUT"
  think "The checker does not accept proposals/$MON.json. Fix every point and write the whole file again, without giving up what matters most for the athlete:
$OUT" --resume "$SID"
  OUT=$("$GPY" "$T/tools/coachweek.py" check "$MON" 2>&1) || { echo "$OUT"; fail "The new week did not pass the safety limits."; }
fi
echo "$OUT"
"$GPY" "$T/tools/coachweek.py" apply "$MON" --dry || fail "The changes could not be prepared."
[ -n "$DRY" ] && { echo "dry run: nothing changed. Proposal: $P/$MON.json"; mv "$P/$MON.json" "$P/${MON}_dry.json"; exit 0; }
RES=$("$GPY" "$T/tools/coachweek.py" apply "$MON" 2>&1); RC=$?; echo "$RES"
[ $RC = 0 ] || { [ -s "$P/${MON}_applied.json" ] && [ -n "$(find "$P/${MON}_applied.json" -mmin -5)" ] && fail "The plan and Garmin are updated, but the dashboard is not."; fail "Garmin did not take the new week."; }
bash "$T/tools/deploy_web.sh" || push "Site not updated" "The new week is on Garmin, but the site still shows the old one." warning "#week-$MON"
LINE=$("$PY" -c "import json,sys; sys.stdout.reconfigure(encoding='utf-8'); a=json.load(open(sys.argv[1],encoding='utf-8')); print(a['summary'] + (' Some old workouts are still on Garmin: see the log.' if a['left'] else ''))" "$P/${MON}_applied.json" | tr -d '\r')
push "Your week is ready" "$LINE" calendar "#week-$MON"
