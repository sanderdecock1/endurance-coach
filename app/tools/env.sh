# Sourced by every script here: where things are on this computer. No fixed user names or paths.
#   T data folder   CODE this folder   PY python   GPY the Python of the Garmin tool (it has garminconnect and mcp)
export PYTHONUTF8=1 PATH="$HOME/.local/bin:$PATH"
for _d in /opt/homebrew/opt/coreutils/libexec/gnubin /usr/local/opt/coreutils/libexec/gnubin; do [ -d "$_d" ] && PATH="$_d:$PATH"; done   # macOS: the scripts need GNU date (brew install coreutils)
_p() { if command -v cygpath >/dev/null; then cygpath -m "$1"; else printf '%s' "$1"; fi; }
T=$(_p "${COACH_ROOT:-$HOME/.training}"); CODE=$(_p "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"); SEC="$T/secrets"; export COACH_ROOT="$T"
PY=python; command -v python >/dev/null && python -c 'import sys; sys.exit(sys.version_info < (3, 10))' 2>/dev/null || PY=python3
GPY=""; if command -v uv >/dev/null; then _u=$(_p "$(uv tool dir | tr -d '\r')")/garmin-mcp; for _g in "$_u/Scripts/python.exe" "$_u/bin/python"; do [ -x "$_g" ] && GPY="$_g"; done; fi
setting() { "$PY" "$CODE/settings.py" get "$1" | tr -d '\r'; }
site() { [ -s "$CODE/workers_subdomain.txt" ] && echo "https://coach.$(tr -d '[:space:]' < "$CODE/workers_subdomain.txt").workers.dev"; }
cloudflare() {
  [ -s "$SEC/cloudflare_token.txt" ] || { echo "Missing $SEC/cloudflare_token.txt (see SETUP.md, online dashboard)"; exit 1; }
  export CLOUDFLARE_API_TOKEN=$(tr -d '[:space:]' < "$SEC/cloudflare_token.txt")
  [ -s "$SEC/cloudflare_account_id.txt" ] && export CLOUDFLARE_ACCOUNT_ID=$(tr -d '[:space:]' < "$SEC/cloudflare_account_id.txt") || true
}
# send a push to the phone with the free ntfy app: push "title" "text" tag "page"
push() { local t; t=$(tr -d '[:space:]' < "$CODE/ntfy_topic.txt" 2>/dev/null) || true; [ -n "$t" ] || { echo "no push: tools/ntfy_topic.txt is empty"; return 0; }
  curl -s -m 20 -H "Title: $1" -H "Tags: $3" -H "Click: $(site)/${4:-}" -d "$2" "https://ntfy.sh/$t" >/dev/null && echo "push sent: $1"; }
