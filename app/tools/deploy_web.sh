#!/usr/bin/env bash
# Publish the dashboard: a Cloudflare Worker with a D1 database, both free. The first run makes everything; run it again after every change of the plan.
# Needs secrets/cloudflare_token.txt and secrets/coach_pin.txt. Other secrets are made here and never printed.
set -euo pipefail
source "$(dirname "$0")/env.sh"; cloudflare; W="$T/web"; WR="npx --yes wrangler@3"
[ -s "$SEC/coach_pin.txt" ] || { echo "Missing $SEC/coach_pin.txt: run: python setup.py --window pin (in the repo)"; exit 1; }

# 1) the app and the data of the coach
bash "$T/web_next/tools/promote.sh" >/dev/null
"$PY" "$CODE/build_reports.py" >/dev/null
cp "$T"/dashboard/{data.js,pmc.js,leaderboard.js} "$W/public/"
cp "$T"/routes/routes-*.json "$W/public/" 2>/dev/null || true   # only when you made routes
rm -f "$W/public/reports.js"   # the reports are private: the Worker gives them only after the PIN
"$PY" "$T/web_next/tools/build_season.py" "$W/public"
cd "$W"

# 2) the settings of the Worker; the database is made once and its id is kept in wrangler.toml
[ -f wrangler.toml ] || cp wrangler.template.toml wrangler.toml
"$PY" - <<'P'
import json, os, re, sys, urllib.request
sys.path.insert(0, "../tools"); import settings
t = open("wrangler.toml", encoding="utf-8").read(); put = lambda k, v, t: re.sub(rf'^{k} = ".*"$', f'{k} = "{v}"', t, flags=re.M)
t = put("TZ", settings.get("place.tz", "Europe/Brussels"), t); t = put("BACKFILL_FROM", settings.get("backfill_from", ""), t); t = put("PRIVATE", "0" if settings.get("public") is True else "1", t)
if "DATABASE_ID" in t:
    acc = os.environ.get("CLOUDFLARE_ACCOUNT_ID"); base = "https://api.cloudflare.com/client/v4/accounts"
    def go(url, data=None): return json.load(urllib.request.urlopen(urllib.request.Request(url, data=data, headers={"Authorization": "Bearer " + os.environ["CLOUDFLARE_API_TOKEN"], "content-type": "application/json", "user-agent": "coach-setup"})))["result"]
    if not acc:
        L = go(base)
        if len(L) != 1: sys.exit("Put your account id in secrets/cloudflare_account_id.txt (Cloudflare dashboard, Workers & Pages, on the right)")
        acc = L[0]["id"]
    have = [x for x in go(f"{base}/{acc}/d1/database?name=coach") if x["name"] == "coach"]
    t = t.replace("DATABASE_ID", (have[0] if have else go(f"{base}/{acc}/d1/database", b'{"name": "coach"}'))["uuid"]); print("database ready")
open("wrangler.toml", "w", encoding="utf-8", newline="\n").write(t)
P
$WR d1 execute coach --remote --file schema.sql -y >/dev/null && echo "tables ready"

# 3) the code and the files
OUT=$($WR deploy 2>&1) || { echo "$OUT" | tail -20; exit 1; }
SUB=$(echo "$OUT" | grep -oE "https://coach\.[a-z0-9-]+\.workers\.dev" | head -1 | sed -E 's#https://coach\.([^.]+)\..*#\1#'); [ -n "$SUB" ] && echo "$SUB" > "$CODE/workers_subdomain.txt"

# 4) secrets: made once, sent only when new
put_secret() { local mark="$SEC/.pushed_$1"; if [ -s "$2" ] && { [ ! -f "$mark" ] || [ "$2" -nt "$mark" ]; }; then tr -d '[:space:]' < "$2" | $WR secret put "$1" >/dev/null && touch "$mark" && echo "secret $1 set"; fi; }
[ -s "$SEC/coach_session_secret.txt" ] || "$PY" -c "import secrets; print(secrets.token_urlsafe(48), end='')" > "$SEC/coach_session_secret.txt"
[ -s "$SEC/coach_admin_key.txt" ] || "$PY" -c "import secrets; print(secrets.token_urlsafe(32), end='')" > "$SEC/coach_admin_key.txt"
put_secret SESSION_SECRET "$SEC/coach_session_secret.txt"; put_secret ADMIN_KEY "$SEC/coach_admin_key.txt"; put_secret OWNER_PIN "$SEC/coach_pin.txt"
G="$SEC/garmin_server/garmin_tokens.json"
if [ -s "$G" ] && { [ ! -f "$SEC/.pushed_GARMIN_TOKENS_SEED" ] || [ "$G" -nt "$SEC/.pushed_GARMIN_TOKENS_SEED" ]; }; then
  "$PY" -c "import json,sys; d=json.load(open(sys.argv[1])); print(json.dumps({k:d[k] for k in ('di_token','di_refresh_token','di_client_id')}), end='')" "$G" | $WR secret put GARMIN_TOKENS_SEED >/dev/null && touch "$SEC/.pushed_GARMIN_TOKENS_SEED" && echo "Garmin login of the site set"
fi
bash "$CODE/site_push.sh" || echo "reports or questions not sent"
echo "Live: $(site)"
