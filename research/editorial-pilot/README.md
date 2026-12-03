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

## Review

Follow the handoff's browser matrix, accessibility checks and deployment discipline. Retain the existing editorial hero, installation controls, footer, one surface and pinned V2 fixture. The registry command and the V2 preview fixture are distinct. No release or production merge without owner approval.
