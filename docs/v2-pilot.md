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

## Focused navigation result — November 28, 2026

[Captured result](../benchmarks/browser/results/2026-11-28-navigation-contract.json). The pinned pre-change source passed 2/8 scenarios; candidate `06a0695` passed all 8 in the same sandbox, including the six previously failing cases (three defect categories). Registry source equality and generator check passed. CI [#123](https://github.com/francozeta/stepper/actions/runs/46185726938) completed pnpm check (110 tests, lint, types, registry, production build) and the separate internal benchmark test. No runtime dependencies added. Sandbox stopped after 47.803 seconds, 33.436 seconds active CPU; ingress 272.24 MB. Cost unverified.

The test uses a controlled synthetic browser fixture, plain anchors for both composition APIs, and an emulated touch viewport with reduced motion. It does not establish real Next Link router behavior, SSR/hydration, visual parity, physical Safari or backend cancellation. The intentional contract change is that guarded link/form native defaults are prevented even on successful guards; the consumer must perform its accepted route/submission. Next step: independent V2 consumer pilot above, then experimental npm pack validation. No public publish or merge.

## Coordinating parallel work

PR #47 is the modernization foundation; PR #48 is stacked on it and serves as the current V2 review candidate. Until an explicit integration decision, use the current #48 head as the base for independent pilot, npm distribution, and motion experiments. Small follow-ups may stay on #48. Independent work should use narrowly scoped branches/PRs targeting that candidate, with pinned base and explicit ownership; reconcile conflicts and rerun combined checks before release. Neither foundation nor candidate has merged to main. Final merge order and release require owner approval. Document public launch evidence and acknowledgements; visibility is a goal, not a guaranteed outcome.
