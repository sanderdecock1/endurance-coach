# Setup guide for Claude Code

You are Claude Code on the computer of someone who wants this coach. They ran one command and expect you to do the rest. This file has everything you need, from an empty computer to a working coach.

**How to work**
- Do the steps in order. Do everything yourself that you can. Ask only what this guide tells you to ask.
- Talk simply. Many people who want a coach are not programmers. Say what happens now and what they have to do, one thing at a time.
- **Secrets never go through the chat.** No Garmin password, PIN or token. `python setup.py --window <step>` opens a window where the person types it. If someone pastes a secret anyway, don't repeat or use it, and tell them to change it. Never read or print anything in `~/.training/secrets/` or `~/.garminconnect/`.
- `python setup.py --check` shows what is there and what is still to do. It changes nothing. Use it whenever you are not sure, also to continue after a break.
- Use `python3` instead of `python` on macOS and Linux.
- Never claim that something works before you have seen it work.

This guide is for the coach on a computer. For the coach in the cloud, with a login and in the Claude app: do step 1 here, then `docs/cloud.md`.

**What gets installed**
| Where | What |
|---|---|
| `~/.claude/skills/adaptive-endurance-coach/` | the coach: how it plans, measures load and recovery, feeds and races |
| `~/.training/` | everything about this athlete: settings, plan, notes, load, secrets, and the code of the dashboard |
| Claude Code, MCP server `garmin` | the connection with Garmin ([Taxuspt/garmin_mcp](https://github.com/Taxuspt/garmin_mcp), a separate open-source project, fixed at one version) |

**Tell them this first, in two or three sentences:** Garmin has no official API for private persons. The Garmin tool signs in the way the Garmin app does. So it can stop working when Garmin changes something, and it is at their own risk. The sign-in stays on their computer, and lasts about six months. They need a free Garmin Connect account with a Garmin watch or bike computer, and a Claude subscription. Everything else is free.

---

## Step 1. The basics
1. Is Python there? `python --version` must say 3.10 or newer. If not, install it (Windows: `winget install Python.Python.3.12`, macOS: `brew install python`, or python.org). A program that was just installed is often only found in a new terminal; use its full path, or ask them to open a new terminal and run the start command again.
2. Run `python setup.py`. If it names missing programs, tell the person what they are for, install them with the command it shows, and run it again.
   - It installs the Garmin tool, adds it to Claude Code, copies the coach and makes `~/.training`. It can be run again safely and never overwrites training data.
   - If it says that `~/.training` already holds another coach: stop, look at what is in it, tell the person, and only use `--force` when they agree.
   - Windows can block `uv` with Smart App Control. Then only the person can allow it, in Windows Security.

## Step 2. Sign in to Garmin
Say: *"A window opens. Sign in to Garmin there. After that your coach starts in that same window, and you can close this one."* Then run:

```
python setup.py --window login
```

That new window is a fresh Claude Code session, because Claude Code only loads a new tool when it starts. It continues with step 3. Your session is finished. If the window does not open, the script prints a command that they can run in a terminal themselves.

## Step 3. Onboarding (you are in the new window)
1. Load the skill `adaptive-endurance-coach`. Read its `references/onboarding.md` and `references/online-app.md`.
2. Check the connection with the Garmin tool `get_full_name`. If the tools are missing: `claude mcp get garmin`. If the sign-in fails: `python setup.py --window login` again.
3. Do the onboarding of the skill, step by step, as the coach: goal, races, hours, history, injuries, body data, thresholds, tone. Take what Garmin already knows and ask them to confirm it.
4. Write the settings and the plan as `references/online-app.md` describes:
   - `~/.training/config.json` (see below)
   - `~/.training/metrics/` with the past 90 to 120 days of load from Garmin
   - `~/.training/plans/sessions.json` and `plans/season_outline.json`, after they agree with the plan
5. Build and check. All three must end without an error:
   ```
   python ~/.claude/skills/adaptive-endurance-coach/scripts/pmc.py
   python ~/.training/tools/build_dashboard.py
   python ~/.training/web_next/tools/build_season.py
   ```
6. Put the first week on Garmin (`references/garmin-workouts.md`), after they say yes. Read it back with `get_scheduled_workouts`. Write the ids in `plans/garmin_ids.json`.
7. Open `~/.training/dashboard/index.html` in their browser: the simple dashboard, on this computer only.

The coach works now. Tell them how to talk to it: start `claude` anywhere and say for example "Coach, how was my run?" Then offer step 4.

### config.json
| Key | Meaning |
|---|---|
| `name`, `sex` (`male`/`female`, for the energy formula), `birth_year`, `height_cm`, `weight_kg` | needed |
| `goal` | needed: `{"name": "Berlin Marathon", "date": "2027-09-26"}` |
| `races` | `[{"priority": "A", "name": "…", "date": "…"}, …]`, empty: only the goal |
| `place` | `{"lat": 52.5, "lon": 13.4, "tz": "Europe/Berlin"}` for weather, daylight and the time zone. One decimal is enough: never the exact address |
| `coach_name`, `tone` | name of the coach in the chat; Mentor, or what they chose |
| `protein_g`, `fat_g` | empty: 1.8 g and 1 g per kg |
| `backfill_from` | first day the online dashboard reads from Garmin, `YYYY-MM-DD`. Empty: 60 days back |
| `public` | `false`: the whole site needs the PIN. `true`: everybody with the link can see the plan, the activities and the health charts. Notes, check-ins, reports and the chat always need the PIN. Only change it when they ask, and tell them this |
| `public_nutrition` | only for a public site: also show food and weight |
| `pool` | hours of their pool, see `tools/pool_check.py`. Empty: any hour |
| `zwift_dir` | `Documents/Zwift/Workouts/<number>`, to put bike workouts in Zwift too |
| `moves_host` | only with 3D exercises, see step 7 |

## Step 4. What else do they want?
Ask which of these they want. All free, all optional, in this order:
1. **Online dashboard** on phone and computer, with workouts, weather, charts and the check-in form (step 5). Needs a free Cloudflare account.
2. **A coach that works by itself**: the week planned every Sunday evening, a report every Monday morning, and the chat on the dashboard (step 6). Needs step 5, and a computer that is on or asleep.
3. Extras (step 7).

To show what the dashboard looks like first: `python demo/run.py`, then http://localhost:8791 (PIN 2468). It shows an invented athlete. Stop it afterwards.

## Step 5. Online dashboard
Node.js 18 or newer is needed (`python setup.py --check`).
1. **Cloudflare account**: they sign up at https://dash.cloudflare.com/sign-up (free, no card). Then they open *Workers & Pages* once and choose a name for their `workers.dev` address when it asks.
2. **Token**: at https://dash.cloudflare.com/profile/api-tokens they click *Create Token*, take the template *Edit Cloudflare Workers*, add the permission *Account, D1, Edit*, choose their account and *All zones*, and create it. Then: `python setup.py --window cloudflare`
3. **PIN**: `python setup.py --window pin`
4. **Garmin sign-in of the site**: `python setup.py --window garmin-site`. The site reads new activities every 5 minutes, also when the computer is off, so it has its own sign-in. Tell them that this sign-in is stored with their own Cloudflare account.
5. Check that `config.json` has `place` and that the three commands of step 3.5 work. Then publish (use Git Bash on Windows: `& "C:\Program Files\Git\bin\bash.exe"`):
   ```
   bash ~/.training/tools/deploy_web.sh
   ```
   The last line is the address. If it asks for an account id, put it in `~/.training/secrets/cloudflare_account_id.txt` (it is not a secret; it is on the Workers page).
6. **Look at it**: open the address. Without the PIN there may only be a PIN form. They sign in, and *Sync now* under More should bring activities within a minute. On a phone they can add the page to the home screen.

After every change of the plan: `build_dashboard.py`, then `deploy_web.sh`.

## Step 6. A coach that works by itself
Tested on Windows. On macOS and Linux it is new ground: say so. macOS needs `brew install coreutils`.
1. **Sign-in that lasts**: `python setup.py --window claude-token`. Without it the unattended runs use the normal sign-in, which can end. These runs use the limits of their Claude subscription.
2. **Push messages** (optional): they install the free app *ntfy* and subscribe to the topic in `~/.training/tools/ntfy_topic.txt`. It is a random name; whoever knows it can read the messages.
3. **First try, without changing anything**: `bash ~/.training/tools/sunday_checkin.sh plan --dry`. Read the end of its output with them.
4. **Switch it on**: `python ~/.training/tools/install_tasks.py install`, or only `chat`, `checkin` or `report`. Tell them what it does: Sunday 18:00 a reminder when the check-in form is empty, 20:00 the plan for the week, also on Garmin; Monday 06:00 the report; and the chat program that starts at sign-in. `remove` takes it away. On macOS and Linux it prints lines for `crontab -e`.
5. **Test the chat**: open the dashboard, tap the cat and ask something. No answer: `~/.training/chat/coach.log`.

What keeps it safe: Claude only writes a proposal. `tools/coachweek.py` checks it against fixed limits (hours, load, pain, recovery) and makes the change. In the chat nothing changes before a tap on *Use this*. It only touches Garmin workouts that it made itself; their names start with `AEC`.

## Step 7. Extras
- **Running and riding loops from the front door**: `~/.training/tools/routes/README.md`. The most work of all, and the site then holds the home address.
- **3D exercises for strength training**: `~/.training/web_next/moves/README.md`. 166 MB of models, on a Cloudflare Pages project of their own.
- **Creatine reminder for the iPhone**: `creatine-reminder/README.md`.
- **Personal bests of friends**: `~/.training/dashboard/leaderboard.js`. Ask the friends first; with a public site everybody can read it.

## Later
- **Update**: `git pull`, `python setup.py`, and with a site `bash ~/.training/tools/deploy_web.sh`. Files that were changed by hand go to `~/.training/backups/` first. After an update of the chat: `bash ~/.training/tools/coachchat/live.sh stop`; it starts again by itself.
- **Garmin asks for a new sign-in** (about every six months): `python setup.py --window login`, and `--window garmin-site` for the site, then `deploy_web.sh`.
- **Remove everything**: `python ~/.training/tools/install_tasks.py remove`, `claude mcp remove garmin -s user`, `uv tool uninstall garmin-mcp`, the Worker and the D1 database `coach` in Cloudflare, and the folders `~/.claude/skills/adaptive-endurance-coach`, `~/.garminconnect` and `~/.training`. The last one is their whole training history: ask twice.

## When something does not work
| What you see | What to do |
|---|---|
| No Garmin tools | A new Claude Code session is needed after step 1. `claude mcp get garmin` shows the program |
| Garmin says 401 or 429 | 401: sign in again. 429: too many tries, wait an hour |
| `config.json still needs` or `sessions.json still needs` | Onboarding is not finished. Fill in what it names, with the person |
| Fitness chart is empty | Not enough history in `metrics/daily_load.csv` yet. Below 42 days the numbers are not reliable |
| `deploy_web.sh`: workers.dev | They have not chosen their workers.dev name yet, step 5.1 |
| `deploy_web.sh`: Authentication error | The token lacks *D1, Edit* or *Workers Scripts, Edit*, step 5.2 |
| No activities on the site | More, Sync now shows the reason. Usually the Garmin sign-in of the site, step 5.4 |
| The coach is asleep in the chat | The computer or the chat program is off. `python ~/.training/tools/install_tasks.py list` |
