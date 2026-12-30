# Endurance Coach
A personal endurance coach for Claude Code: a coaching skill, a Garmin connection and a dashboard.

- **Somebody wants to install, continue or repair it:** follow `SETUP.md` from the top. `python setup.py --check` shows how far they are.
- **Somebody wants coaching:** use the skill `adaptive-endurance-coach`. Their data is in `~/.training/`, never in this repo.
- **Somebody wants it in the cloud** (login, no computer that stays on, talking in the Claude app): `docs/cloud.md`.
- **Somebody wants to change the code:** work here, not in `~/.training`. `python tests/run.py` runs all tests, `python demo/run.py` shows the dashboard with an invented athlete, `python setup.py` puts the new version in `~/.training`.

Rules
- No personal data in this repo: no names, health data, places, addresses, tokens. Demo data is made by `demo/make_demo.py`.
- Never read or print `~/.training/secrets/` or `~/.garminconnect/`. Secrets are typed in `python setup.py --window <step>`, not in the chat.
- Only free services.

Where things are: `skills/` the coach, `app/tools/` builders, weekly automation and chat program, `app/web/` the Cloudflare Worker, `app/web_next/public/` the dashboard, `templates/` the empty start of `~/.training`.
