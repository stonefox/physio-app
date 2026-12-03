# Core & Hips

A gamified, randomised home-exercise tracker: a 10–15 minute core and hip routine, three times a week. It's a static PWA with no framework and no build step, and it syncs between devices through a secret GitHub Gist.

## Layout

```
site/            the app; this folder is what gets deployed
  index.html, sw.js, manifest.webmanifest, css/, icons/
  data/exercises.json      exercise library (cues, doses, equipment, videos)
  js/core/                 pure logic: draw, progression, scoring, merge, calendar, checkpoints, summary
  js/sync/gist.js          GitHub Gist sync
  js/diagram/              mannequin renderer + pose data for every exercise
  js/ui/                   screens
tests/           unit tests (node --test)
docs/sources.md  research sources and verification status
REVIEW.md        open questions and decisions to check
```

## Run locally

```sh
npm run serve     # python3 -m http.server -d site 8080 → http://localhost:8080
npm test          # node's built-in test runner, no dependencies
```

## Hosting

GitHub Pages. `.github/workflows/pages.yml` runs the tests and publishes `site/` on every push to `main`. In the repo's **Settings → Pages**, the source is **GitHub Actions**.

## Data and privacy

- The repo is public, so it holds no personal data: no names, history or logs.
- Your log lives in the browser's localStorage and, if you turn sync on, in a **secret gist**. Secret gists are *unlisted, not private*: anyone with the URL can read them.
- The GitHub token lives only in localStorage under its own key. It's never written to the data document, the gist, exports or the console.
- The data model is an append-only event log (merged as the union of events by ID) plus per-key last-write-wins settings. Levels, tiers, points and debts are always recalculated from the log, so two devices can't disagree.
