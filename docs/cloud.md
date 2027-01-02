# The coach in the cloud

Everything runs on your own Cloudflare account: the dashboard, the plan, the notes, the sync with Garmin and the connector for Claude. No computer of yours has to be on. You open the dashboard anywhere and sign in, and you talk to your coach in the Claude app on any device.

| Part | Where |
|---|---|
| Dashboard, rules, Garmin sync, connector | one Cloudflare Worker, `coach` (`app/web/src`) |
| Plan, settings, notes, activities, health, changes | one D1 database (`app/web/schema.sql`) |
| Login | Cloudflare Access, for one email address. The Worker checks the signature again (`access.js`) |
| The coach | Claude, with the connector `https://<your address>/mcp` (`mcp.js`, guide in `app/web/coach/`) |

It runs on the free plans of Cloudflare. The dashboard stays inside the 10 ms of computing time for each request; the questions of Claude take 13 to 35 ms, which Cloudflare allows now and then. If Claude ever gets "exceeded resource limits" (error 1102), the paid Workers plan takes that limit away. Cloudflare asks for a payment method to switch the login on, also for the free plan. Claude needs a plan with custom connectors.

## Setting it up
1. **Cloudflare:** make an account, switch on Zero Trust (Free) and open Workers & Pages once, so you get a `workers.dev` name.
2. **Login first:** Zero Trust, Access, Applications: a self-hosted application for `coach.<name>.workers.dev` with one policy, *Allow* for your email address. Under advanced settings: Managed OAuth on, with the redirect address `https://claude.ai/api/mcp/auth_callback`. Note the application audience tag (AUD).
3. **Worker and database:** an empty Worker `coach` and a D1 database `coach`. Secrets of the Worker: `ACCESS_TEAM` (`<team>.cloudflareaccess.com`), `ACCESS_AUD`, `OWNER_EMAIL`, `TZ` (such as `Europe/Brussels`). Preview addresses off.
4. **Code:** Worker, Settings, Build, Connect: your fork of this repo. Deploy command `bash app/tools/deploy_cloud.sh`. Build variable `D1_ID` = the id of the database. Every push to that branch goes online. To try it with an invented athlete, use a second database with `D1_NAME=coach-demo` and `DEMO=1`.
5. **Garmin:** on a computer with this repo, uv and Node.js: `python setup.py --window garmin-cloud`. Nothing else of the coach has to be on that computer. The password goes to Garmin only, the sign-in goes straight to the vault of your Worker. The same command again when Garmin asks for a new sign-in.
6. **Claude:** Settings, Connectors, Add custom connector: `https://coach.<name>.workers.dev/mcp`. Then say: "Help me set up my coach."

An existing `~/.training` can come along: `python app/tools/to_cloud.py out.sql`, load it into the empty database with `npx wrangler d1 execute coach --remote --file out.sql`, and delete the file. Afterwards switch off the weekly tasks of the local setup, or two coaches work on one calendar.

## How a change goes
Claude proposes, the rules check it, you say yes, the workouts go to Garmin, the plan is saved in one step, and the old workouts go away. If Garmin or the database fails before the plan is saved, nothing changes. What is left behind on Garmin is cleaned up at the next sync. Every change of the plan or the settings can be undone, the newest first. Only workouts that this coach made and that are still called `AEC …` are ever removed.

Planning without asking works with a scheduled task in Claude that runs every morning and uses `plan_week`: it looks at last night and can make today's training lighter (never heavier, and only before noon), it looks at the last days and at what you said about your last two runs, changes the coming days when there is a reason, and plans one day further, so there is always a plan for seven days ahead. Days after that stay open. It stays off until you ask your coach to switch it on (`auto_plan`). Fill in the check-in form on Sunday: without it the load does not go up.

## What Claude can see of Garmin
- **Kept in the database:** activities with laps, and for each day resting heart rate, HRV, sleep, stress, Body Battery, breathing, readiness, VO2max and weight. The sync brings them (tool `health`).
- **Asked when Claude needs it, then kept for an hour:** predicted race times, training status, load focus, readiness with its reasons, lactate threshold, zones, running tolerance, endurance and hill score, heat adaptation, personal records (tool `garmin_fitness`).
- **For one activity:** time in zones, running form, training effect, stamina, how it felt, weather, strength sets, and on request the course in 120 points (tool `activity`). Never the route.
- What a watch does not measure is left out. These numbers never change the limits of the plan.

## Sharing the homepage
The share button (next to the clock, on a phone at the top, and under More) makes a link `/s/<secret>/` that shows only the homepage, without a login. There is one link at a time; *Stop sharing* closes it, and a next one gets another secret.
- `share.js` names every field that goes out. Not in it: notes, pain, reports, food, weight, names of Garmin activities, routes, and the exact place (rounded to half a degree, for the weather). Heart rate, HRV, sleep and readiness only when that is ticked. The titles and targets of workouts are visible.
- The background of your own (below) is not shared: the shared page keeps the mountains.
- The numbers are the same as on your own page: every activity counts, and the load is worked out before it leaves. Only the bike time for race day is left out, because it needs your weight.
- To let it work, add a second self-hosted application in Zero Trust for `coach.<name>.workers.dev` with path `s/*` and one policy, *Bypass* for everyone. Only that path: the rest keeps the login, and the Worker checks that again.

## Not in the cloud version
Zwift files, route loops and the chat on the dashboard itself. They stay in the local setup.

## The 3D exercises
Every exercise in a strength session has a picture; a tap shows it as a moving 3D figure. The files (680 exercises, 170 MB) are on the branch `moves-data`, made with `app/web_next/moves/pack.mjs` and `thumbs.cjs`. The deploy script takes them from there and puts them behind the same login; only new files are uploaded. A fork without that branch works too, without the figures.
- Claude finds names with the tool `exercises`. `moves.js` links a step to an exercise by its name, with the rules in `app/library/strength_moves.json`. No figure is better than a wrong one.
- If a file ever changes, use a new folder instead of `v1`: browsers keep `v1` for a year.

## Your own view behind the page
Instead of the mountains the dashboard can show photos of a riverside of your own, side by side, with the real sun, sky and weather of the moment. Put the recipe in the database as `kv` key `view` (the format is at the top of `sky-view.js`), never in this repo: it tells where you live. The browser gets the photos straight from their site, which must allow that (Wikimedia Commons does), and name the maker in `credit`. No recipe, or no photo: the mountains.
