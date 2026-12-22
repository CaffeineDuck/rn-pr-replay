# How the replays were chosen

Written and committed before any replay ran. `select.py` applies it to the app's history; `replays.json` is its output.

1. Start at the tip of the app's main branch when this was written (`e7fde45`, 2026-12-22 07:00 UTC) and walk back, newest
   first. One squashed commit is one pull request: its parent is the base, the commit is the head. Automated commits with no
   pull request are not counted.
2. **JavaScript only.** Skip a commit that changes what the native build is made from: `app.config.js`, `plugins/`, native
   sources under `modules/`, a patch or package with native code for iOS, the icon fonts.
3. **It runs on an iPhone.** Skip a commit that changes no runtime file under `src/` for iOS. Web and Android variants, tests,
   stories and translations do not count.
4. **The flow reaches it.** Keep the commit when at least one of those files belongs to a screen the flow visits, by the path
   list in `select.py`: login, home and post feeds, post thread, composer, search, profile, notifications, settings, and the
   shared post and profile code those screens draw with. Skip what a phone never shows (the tablet and desktop side bars) and
   code with no screen (push token registration).
5. Stop at 10. None is swapped out afterwards, whatever its result.

The flow (`flows/tour.yaml`) is one tour of the app's main screens, the same file for every base and every head. It was
written after the list of changed files was known and before any run. Remote feature flags come from a local server, the same
for both sides: every `:enable` flag on, every `:disable` flag off. The backend is the app's own mock server, reseeded before
each run of the flow.

Controls: two pairs whose base and head are the same commit, the newest and the oldest base in the list. Each must come out
as no change.
