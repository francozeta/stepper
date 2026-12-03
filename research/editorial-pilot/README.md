# Editorial landing pilot

A standalone Next.js preview in the Stepper repository. It does not replace the main site, public registry or V2 release candidate.

## Current direction

[Autonomous handoff and design history](./HANDOFF.md) is the canonical continuation guide. Start there before modifying this pilot. The current protagonist is Code Review, not the original Notes demo or the abandoned dashboard generator.

## Run

```sh
cd research/editorial-pilot
npm ci
npm run dev
npm run build
```

Use Node 22. Build outputs a static export for local browser testing; Vercel uses the default Next.js output setting. Preview only; do not change the linked site's production root.

## Browser regression suite

Run the suite against the static build from two terminals. Install the test
runner in a separate tools directory so the pilot lockfile and bundle stay untouched.

```sh
npm run build -- --webpack
python3 -m http.server 8771 --bind 127.0.0.1 --directory out
```

```sh
QA_DIR="$(mktemp -d)"
npm install --prefix "$QA_DIR" --no-package-lock --no-save playwright@1.65.2
"$QA_DIR/node_modules/.bin/playwright" install chromium webkit
PLAYWRIGHT_MODULE="$QA_DIR/node_modules/playwright/index.mjs" node qa/code-review.mjs
```

Set `EDITORIAL_ENGINE` to `chromium` or `webkit` to run just that engine,
or `EDITORIAL_URL` to check a different authorized preview. The preview's
deployment protection still applies. This suite does not replace physical iOS or screen-reader review.

## Review

Follow the handoff's browser matrix, accessibility checks and deployment discipline. Retain the existing editorial hero, installation controls, footer, one surface and pinned V2 fixture. The registry command and the V2 preview fixture are distinct. No release or production merge without owner approval.
