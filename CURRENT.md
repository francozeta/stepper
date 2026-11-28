# Current state

## V2 review — draft PR #48

The active branch is `refactor/reduction-pass`. The [consumer installation verifier](./docs/consumer-install.md) passed the three advertised items in Base Nova and Radix Nova with distinct component aliases. A separate Next.js production build using the installed primitive exercised keyboard, focus, async interruption and responsive behavior in Chromium and WebKit. The optional SDK lab exercised real local semantic actions and human interruption.

The [final competitive study](./benchmarks/browser/competitive-validation.md) completed 144 production rounds comparing Stepper V2, the historical core, Stepperize, Ark UI, Dice UI Base and native React. At 4× CPU slowdown, V2's warm release measured 14.3 ms median versus 14.2 ms for the historical Stepper with a shared app gate. Stepperize had the smallest incremental bundle among the libraries. Cold-start variation and the [earlier reasoning and rejected V3 experiment](./docs/stepper-next.md#v2-release-review) remain part of the review record. Physical devices, assistive technology and a live product backend remain open before broader adoption claims.

The [Cloud attribution study](./benchmarks/browser/cloud-attribution.md) isolated callback/child churn and inherited cursor style work. Follow-up candidate scopes the documentation wizard's form subscriptions to computed eligibility at the owner and field values inside the preferences/review panels, keeps a stable navigation callback and reads fresh form values for validation. Core, registry and dependencies unchanged. Behavior regression passed in CI #121 (103 tests); real-route profiling pending. No new timing claim. An opt-in cursor-boundary suite is prepared; it pins cursor inheritance on fixture panels/footer while retaining the animated rail and checks the settled fill. Vercel ran 16 rounds successfully; log truncation prevented retention of full measurements, so no speed claim and no change to the core. Compact per-variant export added. Sandbox stopped. Latest editorial changes await CI.

Navigation contract follow-up: guarded controls now prevent native default actions before awaiting authorization, use the latest committed owner callback for a current request, and report current guard exceptions through optional onGuardError (console error fallback). Stale failures are discarded. The app still owns route changes, form submission and external cancellation. Registry mirrors updated. Focused Vercel browser comparison passed 8/8 candidate scenarios (2/8 baseline); Verify job #123 passed pnpm check with 110 tests and its separate benchmark test. See the retained report for scope and limitations. See [V2 pilot gates](./docs/v2-pilot.md).

## Previous modernization review

Active branch `refactor/base-ui-stepper`, PR #47. The final refinement from `b77468d` through `7dd530a` consolidates navigation and step lookup, reduces Trigger subscriptions, and rejects stale guard or onboarding actions after human interruption. The follow-up keeps mounted implicit steps in order when their metadata changes and gives distinct step values distinct accessibility IDs.

The registry declares its `cn` dependency and requires Node.js 22 or newer. The app retains the compatibility re-exports. The UI SDK experiment stays in the onboarding lab. The app owns validation and final confirmation.

Read [DESIGN.md](./DESIGN.md) for the approved behavior and [modernization notes](./docs/stepper-next.md) for the comparison, validation and open checks. The refinement is in review. A merge or release requires explicit owner approval.

The lightweight MDS bridge was initialized and checked in the authorized local workspace. [AGENTS.md](./AGENTS.md) records how to consult it where available. Its generated files and pin are local.
