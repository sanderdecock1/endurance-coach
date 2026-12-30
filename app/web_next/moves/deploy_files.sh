#!/usr/bin/env bash
# Upload the 3D files of the exercises (~/.training/moves_data, made by pack.mjs and thumbs.cjs) to their own Cloudflare Pages address.
# Only needed when those files change: the app itself is published with tools/deploy_web.sh and does not contain them.
set -euo pipefail
source "$(dirname "$0")/../../tools/env.sh"
PROJ="${1:?give a project name of your own, for example coach-moves-7f3a}"
cloudflare
WR="npx --yes wrangler@3"
$WR pages project list 2>/dev/null | grep -q " $PROJ " || $WR pages project create "$PROJ" --production-branch main 2>&1 | grep -iE "created|pages.dev|error" || true
cd "$T/moves_data" && $WR pages deploy . --project-name "$PROJ" --branch main --commit-dirty=true 2>&1 | grep -iE "complete|success|https://|error"
