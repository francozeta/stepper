# V2 pilot gates

The candidate remains in draft PR #48. Do not merge or publish before owner review. The pilot is independent from the performance attribution experiments and does not require a different runtime.

## Navigation contract

A guarded Next/Previous request is a command, not a native link or form submission. The application decides eligibility and performs routing/submission after accepting the requested value. Direct triggers, useStepper actions and external controlled updates remain application-owned, not universally guarded. A current guard throw or rejected promise leaves the selection intact, releases busy state and reports through onGuardError; absent a handler, it logs an error. Obsolete rejections are ignored. Error handlers should not throw. The latest committed navigation callback receives an accepted current request. The guard does not abort server-side effects. Use an app-owned AbortController and idempotent actions where necessary.

Run the focused Chromium comparison from benchmarks/browser/attribution using its existing npm lock and a local Chromium. Fetch the baseline revision first if the clone is shallow.

```sh
npm ci --ignore-scripts --no-audit --no-fund
node navigation-contract.mjs
```

The harness bundles the exact published registry source and the pinned pre-change source with the same locked dependencies. It tests a synthetic controlled flow, not a live Next.js router or backend.

## First independent V2 consumer

- Install the registry item in a disposable shadcn app, not Soma production; preserve the consumer's theme and aliases.
- Start with an explicit, typed three-step workspace onboarding. Keep validation, data and final confirmation in the consumer.
- Exercise SSR/hydration, field retention, remote validation (including failure and interruption), keyboard/focus, narrow/mobile layout, RTL, reduced motion, custom native and link hosts.
- Compare code ergonomics with the historical 0.1.1 npm package, actual route JS and hydration, and consumer-owned styles. No absolute speed claim without matched measurement.
- Review physical iPhone/VoiceOver, external agent actions and backend cancellation before wider adoption claims.
- Explore npm `@francozeta/stepper@next` separately with a local packed tarball, not public publishing. Preserve one canonical core and isolate CSS/entrypoint decisions; no new mandatory SDK or form library.

Record results, rejected ideas and limitations here or link the corresponding report. MDS bridge unavailable in this workspace; checked-in DESIGN.md is the review contract.
