# Browser version

https://donadavs.github.io/points-or-perish/ (for a PC that blocks downloads). GitHub Pages serves `docs/` from the branch
`claude/project-thread-6fh0l6`. Do not delete that branch, and keep the address: saves belong to the address.

## Updating it with a new release
1. On that branch, bring in the release (`git fetch origin main && git merge origin/main`).
2. `python3 -I web/build_web.py --app build/pc-app-X.Y` (the finished PC game folder). It stops if a text it replaces has changed.
3. Commit `docs/` and push. The page follows in a minute or two, and saves carry on.

## Files
- `web.js`: full screen, save copy (💾 on the title screen), online save.
- `voices.js`, `voices-worker.js`: the 120 voices of the PC app, run inside the browser. `docs/voices/` (91 MB) is made by
  `build_voices.py` and stays as it is between releases.
- `save-script.gs`: the Google Apps Script for the online save. The filled-in copy with the key is not in this repo.
  The game gets the script's id and the key from the private link: `#save=<id>.<key>`. If the script changes, update the
  existing deployment (Manage deployments), because a new deployment has a new id and breaks the link.
