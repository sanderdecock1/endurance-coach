# Exercises in 3D

From https://github.com/cihataykas/talktofit-3d-exercises (MIT, 680 exercises, man and woman), gym machines from gym3d (MIT). Both licences are in `player/` and online next to the files; the credit at the bottom of #moves must stay.

- `player/`: their web player. Changed here: files are gzipped containers (asset.ts), the app's own motion switch and zoom limits (index.ts), the body maths without throwaway objects, same result, twice as fast (skin.ts). `npm install --ignore-scripts && node build.mjs` makes `../public/moves3d.js`.
- `pack.mjs <their data folder> ~/.training/moves_data ../public`: checks and packs the 3D files and writes `../public/moves.json` (names and groups come from list.mjs). `thumbs.cjs ~/.training/moves_data 0..5 6` draws the pictures (six at once).
- `deploy_files.sh`: `deploy_files.sh <project>` uploads `~/.training/moves_data` (166 MB) to your own https://<project>.pages.dev. Put that address in `moves_host` of config.json and run tools/deploy_web.sh; without it the app hides everything about 3D exercises. Only needed when those files change. If a file ever changes, use a new folder instead of v1 (browsers keep v1 for a year) and change HOST in moves.js.
- `../public/moves.js`: the button's target (#move-<id>), the catalogue (#moves) and the player's screen.
- Which exercise belongs to a strength step: `~/.training/tools/strength_moves.py` with the rules in `~/.training/library/strength_moves.json`, run by build_dashboard.py. It prints every step without an exercise. No match is better than a wrong one. Try a name: `python ~/.training/tools/strength_moves.py "Bench press"`.

