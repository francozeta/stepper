# V2 pilot gates

[PR #50](https://github.com/francozeta/stepper/pull/50) on `release/v2` is the consolidated candidate. See [the release checklist](v2-release-candidate.md) for current checks and authorization. PRs #47–#49 are historical.

## Focused navigation contract

From a full Git checkout, run the focused comparison with the lock in `benchmarks/browser/attribution`. The baseline is `1f08c99d08d1652d72a6bf585a9e57bfaa545379`; fetch it first in a shallow clone.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npx playwright install --with-deps --only-shell chromium
node navigation-contract.mjs
```

For a compatible local Chromium, set `STEPPER_CHROMIUM_EXECUTABLE=/path/to/chromium` and skip the browser download. The harness compares the exact generated registry source at HEAD with the pinned baseline. It exercises a synthetic controlled flow with plain anchors. The [integrated consumer](v2-release-candidate.md#verification-checklist) covers real Next Link behavior, native forms and hydration.

The [historical result](../benchmarks/browser/results/2026-11-28-navigation-contract.json) was manually transcribed from a run on `06a0695`. It records 8/8 candidate and 2/8 baseline cases. That run covers neither the current source nor the latest mirror. [Verify #123](https://github.com/francozeta/stepper/actions/runs/46185726938) covers the associated earlier CI run.

## Independent product pilot

Use an independent, disposable consumer with explicit steps and consumer-owned workflow state. Exercise interruption, retained data and stale guard resolution with actual product rules before adopting in a live application. Test backend cancellation, idempotency and authorization separately from the navigation guard. Keep physical-device and screen-reader results separate from emulation. Use the canonical registry item; the private pack remains a verification fixture.
