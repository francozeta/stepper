# Research 008 — Presentation boundary

Base: `820732505d00aebe1b366214561b1740a3451001` (PR #48). Branch: `research/presentation-boundary`. Scope: root state extraction, experimental provider, consumer examples, parity tests; not package publishing or a visual redesign of the approved default.

## Question

Does a numbered rail belong to the navigation primitive? Explicit step IDs, order, eligibility, selected value, request invalidation and navigation actions are useful independently of markup. Numbers, indicator shape, connectors, status text, progress meters and layout are presentation. Panel semantics, native keyboard behavior and accessibility cannot simply be removed; ownership needs to be explicit.

The existing explicit steps API already allows custom controls without a rendered list, but the Stepper root always mounts a styled DOM node and inherited animated property. The candidate shares the exact existing root state through one internal hook and introduces an experimental DOM-free StepperProvider requiring explicit steps. It does not register or animate a progress cursor. No new runtime dependency, second navigation engine, or workflow state machine. The standard Stepper component keeps its current appearance and contract. The new provider is not a replacement wrapper for the stock animated rail; use Stepper for that composition. Existing visual parts are still styled, and importing this provider alone is not yet a separate headless package entrypoint or a measured bundle reduction.

The lab at /drafts/anatomy demonstrates three independent workspace flows: current-task-only text, a native position meter, and a semantic outline. They share the same provider and navigation controls, no invisible StepperList. Field values and confirmation belong to the app. Accessible labels and focus policy are consumer-owned. StepperContent accepts an explicit aria-label without a generated dangling trigger reference. Existing aria-labelledby overrides remain supported.

References: [Base UI Tabs](https://base-ui.com/react/components/tabs), [shadcn Questionnaire](https://ui.shadcn.com/docs/changelog/2026-08-questionnaire), [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines). The goal is independent composition, not emulating tabs or questionnaires.

## Acceptance

- Preserve default behavior, regenerate registry mirrors, and verify the explicit panel label correction and shared navigation hook.
- Provider has no root DOM, numbered indicators, hidden list or cursor; explicit typed steps, disabled skip, nested isolation and async latest intent work.
- Lab examples work independently, retain draft, reject invalid input, allow Back/Continue and human confirmation, and use meaningful accessible labels.
- Verify production browser and SSR/client smoke, existing full CI, narrow/wide layouts and owner preview. No claim of universal headless accessibility or speed until tested.
- Keep provider experimental until independent consumer evidence shows the extra API is justified. Evaluate npm tree shaking separately; do not publish or merge yet.

Private MDS bridge unavailable; checked-in DESIGN.md is the review baseline. This route is intentionally noindex.

## Evidence — November 28, 2026

Revision `32db0c390e0ce2175c88b3a5eb0ccd12a0e2b754`. [Verify #126](https://github.com/francozeta/stepper/actions/runs/46186548586) passed 113 tests, typecheck, lint, registry checks, production build and internal benchmark. The isolated Vercel run used the actual lab component and core with Tailwind 4.2.4, production React 19.2.5, Base UI 1.4.1 and Chromium 159.0.8154.6. Server render and hydrateRoot reported no errors, the six flows passed (three at 390px with reduced motion, three at 1280px with normal motion), no visual root or hidden rail/cursor was mounted, and no page overflow at initial render. Tested validation, draft retention, Back/Continue, Enter, and confirmation. Registry check passed.

[Result](../benchmarks/browser/results/2026-11-28-presentation-boundary.json) · [Preview](https://stepper-42l3ctcgd-franco-zetas-projects.vercel.app/drafts/anatomy) (deployment READY; owner visual review pending). Sandbox stopped after 69.206s, 24.897s active CPU; 272.73 MB ingress. Monetary cost unverified. Complete compact output recovered before stopping; export of the long script was truncated, so the reproduction file was reconstructed from the authored command and not rerun after the documentation commit.

```sh
cd benchmarks/browser/attribution
npm ci --ignore-scripts --no-audit --no-fund
npx playwright install --with-deps --only-shell chromium
node anatomy-contract.mjs
```

This is not a Next.js runtime hydration or live backend test. No measured speed or bundle advantage, physical Safari/AT, or actual visual parity claim. Existing classic Stepper continues using the same visual root and animation. Next research gate: compare whether an independent consumer prefers the provider over the existing explicit steps API; only then consider an optional npm headless entrypoint or moving visual recipes out of the distributed core. Keep PR #49 experimental and separate from #48 until reviewed.

## Distribution diagnostic

Run `node distribution-study.mjs` in the locked attribution workspace. It builds a fixed workspace interface with native React, the classic root and the experimental provider, using custom app-owned controls and then built-in guards. Native is a size reference, not equivalent interruption semantics. A diagnostic replaces top-level display-name helper calls with direct assignments to test tree shaking. A private, disposable npm tarball then exposes one compiled ESM module through both root and styled subpaths. This is an export-resolution and bundle probe, not a package release or a validated declaration/dependency contract. The original core remains unchanged until evidence is reviewed. Report incremental gzip relative to native, bytes attributed to dependencies by esbuild, and tarball size separately.

### Distribution evidence

[Captured compact rows](../benchmarks/browser/results/2026-11-28-presentation-distribution.json). In the same locked Vercel Sandbox, production esbuild output for the custom-controls fixture was 60,938 B gzip for native React, +17,489 B for classic and +17,536 B for the provider. Simply assigning displayName directly did not materially improve elimination (+17,523 B provider). Gating the metadata assignments to development removed otherwise unused visual functions from the production bundle. With `--gate-display-names` enabled, the provider with app-owned controls added 817 B gzip and no attributed Base UI or cn bytes; the equivalent disposable installed npm tarball added 834 B. Built-in guard controls still added 14,666 B and 14,646 B respectively. The classic root with app-owned controls still added 12,359 B because its styling imports cn. The tarball itself was 6,628 B compressed and 27,683 B unpacked, not a browser bundle.

Reproduce both diagnostics in the existing locked attribution workspace:

```sh
node distribution-study.mjs
node distribution-study.mjs --gate-display-names
```

The gated run removes production display names. Treat it as a diagnostic, not a shipping fix: evaluate a tree-shakeable naming approach that preserves useful DevTools metadata or a true shared headless/styled module boundary. No need for a second navigation engine. A headless entry must eventually offer guarded navigation without forcing style/composition dependencies, or state clearly that app-owned actions are unguarded. Compare equivalent semantics before claiming a library-level size advantage. ESM package probe uses two aliases of one compiled file and peer-only dependencies resolved from the locked ancestor; it is not a validated final package contract, separate physical entrypoint, independent framework install, or TypeScript declarations check. No CSS or browser timing comparison here.

The sandbox stopped at 42.792 s, 11.953 s CPU, 22.76 MB ingress; cost unverified. No Chromium installation needed. All compact numeric rows recovered before stop. The runner's flag and bounded output were added afterward to make the tested transformation reproducible; this follow-up was not re-executed. Canonical core/registry unchanged. Next gate: test a shared guard hook and production metadata preservation, then build/pack typed entrypoints and compare the installed consumer in Next.js or Vite. No merge or npm publish.

## Shared navigation boundary (candidate)

Extract the existing guard protocol into useStepperNavigation. Styled Previous/Next still use Base UI render and cn exactly as before; they delegate to the same hook that a consumer can use with native buttons. The hook returns disabled, pending and onClick; callers own the accessible name, native disabled, aria-busy and styling. This is a narrow experimental button integration, not a generalized workflow action API. It shares the same intent clock and error behavior; no extra engine, dependency or automatic form submission.

Run guard-boundary.mjs in the locked attribution workspace with Chromium installed. Compare the unmodified production metadata, development-gated names and pure exported aliases. Test actual exported displayName values, dependency attribution and identical rejection/retry, interruption and callback-update behavior for native hook and Base UI composed controls. Native React is only a bundle reference, not equivalent guard semantics. The metadata alternatives are temporary build transformations, not canonical edits. No performance or package-release claims until measured.

### Shared guard evidence — November 28, 2026

[Captured result](../benchmarks/browser/results/2026-11-28-guard-boundary.json). Candidate `8339e68` shares useStepperNavigation between styled and native button controls. Existing Base UI render and cn remain unchanged. In the same Chromium 159 production fixture, six combinations (original, development-gated names and pure export aliases × native hook and composed styled controls) passed rejection/retry, stale success after Back and latest committed owner callback. First two harness executions failed because the fixture captured an uninitialized swap callback and waited for visibility of an empty marker; both fixed in the same VM, then all six passed. The retained script includes those fixes.

Native React reference 60,681 B gzip; it is not equivalent async validation semantics. Original hook +17,915 B, original styled +17,878 B. Development-gated names: hook +1,471 B, styled +14,920 B. Pure exported aliases: hook +1,475 B with zero attributed Base UI/cn output, styled +14,962 B retaining both dependencies. Pure aliases preserved StepperNext.displayName in the minified metadata fixture whereas gated names did not. StepperProvider did not have explicit metadata in any tested variant; internal component names and all public exports have not been verified. Do not advertise complete production DevTools parity or ship the alias transformation yet. Verify all exported and internally rendered component metadata, generated types, actual package build and other bundlers first. No source metadata modification in this stage.

Sandbox stopped after 97.452 s, 38.170 s active CPU, 272.29 MB ingress. Monetary cost unknown. No visual or timing measurement. The shared hook remains experimental on PR #49; existing registry mirrors updated, no main merge or package publication. Next: physical module/entrypoint boundary or pure alias strategy with metadata parity, typed tarball and independent consumer.
