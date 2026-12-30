#!/usr/bin/env bash
# Monday-morning weekly report. Run by the task of install_tasks.py.
# 1) headless Claude writes ~/.training/reports/<today>.md (read-only Garmin access)
# 2) build reports.js, deploy the dashboard, 3) push a notification to the phone via ntfy.
# Manual run:  bash ~/.training/tools/weekly_report.sh [YYYY-MM-DD]
set -uo pipefail
source "$(dirname "$0")/env.sh"
TODAY="${1:-$(date +%F)}"
mkdir -p "$T/reports/logs"
LOG="$T/reports/logs/$TODAY.log"
exec > >(tee -a "$LOG") 2>&1
echo "=== weekly report $TODAY ($(date)) ==="

source "$T/tools/claude_login.sh"
# First the plan: waits for a check-in that is still running, makes the week when Sunday was missed, or again when the form was saved later
[ "$(date +%F)" = "$TODAY" ] && { bash "$T/tools/sunday_checkin.sh" plan --if-needed || echo "the automatic check-in did not finish, see proposals/logs"; }

d() { date -d "$TODAY $1" +%F; }
s() { date -d "$TODAY $1" "+%-d %b"; }
PROMPT=$("$PY" "$T/tools/settings.py" fill "$T/tools/weekly_report_prompt.md" TODAY="$TODAY" LAST_MON="$(d '-7 days')" LAST_SUN="$(d '-1 day')" \
  NEXT_SUN="$(d '+6 days')" LAST_MON_SHORT="$(s '-7 days')" NEXT_SUN_SHORT="$(s '+6 days')" | tr -d "\r")

G=mcp__garmin__
READ_TOOLS="Read Glob Grep Skill"
for t in get_activities_by_date get_activities get_activity get_activity_splits get_activity_hr_in_timezones \
  get_activity_power_in_timezones get_activity_weather get_hrv_data get_hrv_trend get_sleep_summary_range get_sleep_data get_rhr_day \
  get_training_readiness get_morning_training_readiness get_training_status get_training_load_balance get_training_effect \
  get_personal_record get_scheduled_workouts get_calendar_events get_workout_by_id get_workouts get_user_summary \
  get_stats_range get_body_battery get_stress_summary get_cycling_ftp get_lactate_threshold; do
  READ_TOOLS="$READ_TOOLS $G$t"
done
WRITE_RULES=("Edit(~/.training/reports/**)" "Edit(~/.training/metrics/**)" "Edit(~/.training/coaching_notes.md)")
BASH_RULES=("Bash($PY *pmc.py*)" "Bash($PY *pool_check.py *)")

# Pull the athlete's session notes, weekly check-in and synced activities from the web app
mkdir -p "$T/reports/inbox"
KEYF="$T/secrets/coach_admin_key.txt"; SUBF="$T/tools/workers_subdomain.txt"
if [ -f "$KEYF" ] && [ -f "$SUBF" ]; then
  printf 'header = "Authorization: Bearer %s"\n' "$(tr -d '[:space:]' < "$KEYF")" | curl -sf -m 30 -K - \
    "$(site)/api/export?since=$(d '-14 days')" > "$T/reports/inbox/$TODAY.json" \
    && echo "web export saved" || echo "web export failed"
fi

mkdir -p "$T/work"; cd "$T/work" || exit 1
claude -p "$PROMPT" --permission-mode dontAsk \
  --allowedTools $READ_TOOLS "${WRITE_RULES[@]}" "${BASH_RULES[@]}" \
  --disallowedTools "Read(~/.training/secrets/**)" \
  --max-turns 80
RC=$?
echo "claude exit: $RC"

REPORT="$T/reports/$TODAY.md"
if [ ! -s "$REPORT" ]; then
  echo "No report written."
  push "Weekly report failed" "The Monday report didn't run properly. Log: reports/logs/$TODAY.log" warning reports.html
  exit 1
fi

HEADLINE=$("$PY" "$T/tools/build_reports.py" | tr -d '\r' | sed -n 's/^HEADLINE=//p')
if [ -f "$T/tools/workers_subdomain.txt" ]; then bash "$T/tools/deploy_web.sh" || echo "deploy failed"; fi
push "Weekly report ready" "${HEADLINE:-Your week in review and next week are on the dashboard.}" runner reports.html
