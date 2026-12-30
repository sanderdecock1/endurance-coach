#!/usr/bin/env bash
# The program behind the chat: it has to run on your computer for the coach to answer. A plan change only happens after a tap on "Use this".
#   live.sh run      start it (stays running; a second one stops by itself)      live.sh stop
# Log: ~/.training/chat/coach.log
set -euo pipefail
source "$(dirname "$0")/../env.sh"
case "${1:-}" in
run) [ -n "$GPY" ] || { echo "garmin-mcp is not installed"; exit 1; }; SITE=$(site) || { echo "publish the dashboard first: tools/deploy_web.sh"; exit 1; }
  B=bash; command -v cygpath >/dev/null && B="$(cygpath -m "$(command -v bash)")"
  export COACH_SITE="$SITE" COACH_DEPLOY="'$B' '$CODE/deploy_web.sh'" COACH_PUBLIC="$T/web/public" PYTHONDONTWRITEBYTECODE=1; mkdir -p "$T/chat"; cd "$CODE/coachchat"
  L="$T/chat/coach.log"; [ -f "$L" ] && [ "$(wc -c < "$L")" -gt 2000000 ] && mv "$L" "$L.old"; exec "$GPY" bridge.py >> "$L" 2>&1 ;;
stop) if command -v taskkill >/dev/null; then P=$(netstat -ano | grep "127.0.0.1:47811" | awk '{print $5}' | head -1); [ -n "$P" ] && [ "$P" != 0 ] && taskkill //F //T //PID "$P" >/dev/null && echo stopped || echo "not running"
  else P=$(lsof -ti tcp:47811 || true); [ -n "$P" ] && kill $P && echo stopped || echo "not running"; fi ;;
*) sed -n 2,4p "$0" ;;
esac
