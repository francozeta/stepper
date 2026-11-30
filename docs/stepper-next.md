# Stepper modernization history

See the [current release candidate](v2-release-candidate.md) for decisions and release gates.

## Scope

Move the registry primitive from Radix Slot to Base UI useRender. Keep the
existing workflow contract, string step IDs, ordered-list progress semantics,
and shadcn registry namespace. The documentation site's existing Radix-based
components are not migrated in this phase. Keep legacy asChild temporarily;
new code should prefer render, with nativeButton=false for links.

## Validation gates

Initial CI: registry, lint, typecheck, 37/37 primitive tests and Vercel deployment passed; 73/74 total tests passed. The only failing test referenced removed examples.mdx (replaced with blocks.mdx in the follow-up). New commits require a fresh run.

- pnpm registry:build, inspect generated artifacts, then pnpm check.
- Verify existing asChild behavior, render element/callback, refs and events,
  disabled links, button type, focus traversal, async guards and content mounting.
- Test installation in separate Base UI and Radix shadcn consumers.
- Run desktop/mobile browser tests, including reduced motion.
- Compare against the baseline main branch: installed source bytes, dependency
  graph, build size, runtime interactions and accessible names/focus.
- Check the full site for remaining Radix components; migrate independently
  if justified. Do not switch components.json before migrating its components.

## Phase 2 — separate experiment, not a dependency yet

Compare the Base UI baseline with a small UI SDK prototype and competing
Stepper implementations (Dice UI, Stepperize, Ark UI, Shadcn UI Kit).
Use identical flows: rapid forward/back, dynamic stages, async validation,
mobile keyboard, reduced motion, focus, and human/agent action parity.
Measure rather than assume improvement. Test the cn engine separately.
Do not add Beetle, a new workflow engine, persistence or form ownership.

## Codex handoff

Review the compatibility bridge and composition behavior, regenerate registry
artifacts, run the checks, fix regressions, and produce a Vercel preview.
Keep the PR in draft until verified. Do not merge or publish a release.

## Interaction research — baseline

- A stale async navigation guard must not move the user after the source or destination changes. Added regression cases for a direct jump and a replaced destination.
- /drafts/interactions is a noindex lab, not a registry item. Compare instant height changes with a native WAAPI/ResizeObserver prototype using the same Stepper and flow. No new runtime dependency. Check rapid reversal, reduced motion, preserved input and focus, narrow viewports, and dynamic content. The animation is experimental and not part of the installed core.
- Next compare the same fixture with UI SDK. Measure the rendered result rather than infer performance from library size. Keep cn migration separate until package/version and lockfile can be verified.

## Spatial stability — Experiment 003 (2026-11-27)

Owner feedback identified the changing vertical position of navigation controls as a friction in Adaptive. Spatial adds an intrinsic CSS grid envelope: all three real panels share a grid cell; inactive panels use visibility:hidden, inert and aria-hidden while contributing their intrinsic height. The same controls and form nodes remain mounted. No fixed pixel height, duplicated forms, UI SDK or core changes. Switching steps without changing content should retain control position; expansion, wrapping and viewport changes can still resize the envelope. Trade-off: whitespace and eager mounted content; unsuitable for unbounded or expensive panels without a different layout strategy. Compare the three modes at identical viewport/content, record button-center displacement in CSS pixels and rapid repeated click success, and verify focus, screen-reader exposure, mobile scrolling and reduced motion. Owner acceptance and real browser geometry tests are pending. Unit test covers inert/hidden state, input retention and persistent controls, not measured geometry.

## Connector continuity and focus visibility — 2026-11-27

Owner observed overlapping connector retraction on backward jumps and clipped focus rings. The previous stagger was 80 ms per segment against a 220 ms transition, so multiple segments moved concurrently. The shared typed progress cursor uses one inherited numeric CSS property; each connector maps its index to clamp(0, progress - index, 1). Forward fills in order; backward empties in reverse order. Native CSS retargeting is intended to preserve the current visual value on interruption; explicitly completed items stay filled. Reduced motion or unsupported typed properties use immediate updates. Focus uses an inset outline on the Trigger instead of an external ring clipped by the scrollable List. Do not remove keyboard focus. Preserve the public StepperSeparator name and data-slot, document the visible line as Connector (Track + Fill). Unit tests cover endpoints, explicit completion, and keyboard focus classes; browser timing, pixel-level clipping, RTL, and rapid interruption still require visual/device validation.

## Timing refinement and Continuity — Experiment 004

Owner accepted the connector direction but found the motion too slow. Reduce timing from 220 to 110 ms per segment, capped at 330 ms for long jumps, retaining the shared cursor, linear sequencing, native retargeting and reduced-motion behavior. These are product tuning values, not MDS defaults. Added endpoint timing assertions.

Continuity extends Spatial in the lab only: a small directional incoming panel transition (8 px, 160 ms), canceled on subsequent selection and reduced-motion changes; persistent controls, retained forms and focus recovery when keyboard navigation reaches a disabled boundary or leaves a focused panel. Pointer navigation should not unexpectedly move focus. This is a native reference, not an SDK implementation or a claim of full panel reversal; no new dependencies. Compare against Spatial with identical content and check rapid navigation, mobile keyboard, focus at both boundaries and reduced motion. UI SDK and cn remain separate experiments; browser-level behavior and latest CI pending.

## Shared intent — Experiment 005 (Handoff)

Continuity timing commit d43a766 passed CI and Vercel; owner accepted the visual direction. Handoff is a separate noindex route /drafts/handoff, linked from the layout lab. It uses the same registry primitive but keeps validation in the app. Human and locally simulated agent requests go through one reducer. Required workspace, sequential progression, unknown targets and stale expected stages are rejected; input remains intact. This is not an AI integration, WebMCP registration, or security boundary. It demonstrates a workflow-owned authorization pattern for navigation, not permission to submit or persist data.

Next SDK comparison: read https://ui-sdk.dev/docs/react/installation and https://ui-sdk.dev/docs/agents/connect-an-agent/your-components; install reviewed @ui-sdk/core and @ui-sdk/react together, regenerate pnpm-lock.yaml, read installed docs, and implement a small isolated custom primitive using createChange and the agent key. Route SDK agent requests through the same app policy and compare the result against this fixture. No global tool registration or external action by default; WebMCP requires explicit allow rules (https://ui-sdk.dev/docs/agents/connect-an-agent/webmcp). The native fixture is not a replacement for SDK. Package install/lockfile and browser tests are pending; the core and other experiments are unchanged.

## Agent-ready onboarding — Experiment 006

Pinned @ui-sdk/core and @ui-sdk/react 0.1.0-beta.17 with pnpm 9.15.3 lockfile resolution in a short non-persistent sandbox. The new /drafts/onboarding lab uses a controlled custom progress primitive (definePrimitive, createChange, createParts, agent.actions) and SDK Input/Switch components. The existing Base UI Stepper remains the visual primitive; the app owns validation. A user-initiated local script calls the actual SDK agent.act bridge, not DOM clicks or a fake reducer. It prepares example fields and leaves final confirmation to the user. No model, API key, WebMCP registration, or persistence. Existing values are not overwritten; human edits abort the script. Inactive fields are marked data-agent-hidden. Snapshot and results remain local. The lab allowlist is not a security boundary for server actions. CI, real browser bridge execution, keyboard/mobile, and comparison with prior Handoff are pending. Keep the registry untouched.

## cn migration — final modernization candidate

The UI SDK onboarding commit d9f6b22 passed CI and Vercel. Actual browser agent.act execution has not yet been independently exercised. Preserve it as an opt-in lab.

Follow the official shadcn migration (https://ui.shadcn.com/docs/changelog/2026-09-cn). Pin cn 0.5.2, replace both local helpers with compatibility re-exports, import cn directly in the distributed Stepper, and declare cn in each registry item containing that source. Remove clsx and tailwind-merge as direct dependencies only; transitive copies may remain. pnpm 9.15.3 resolved the lockfile in a disposable 1-vCPU session. The package requires Node >=22; document/check consumer compatibility before releasing. Class contract tests and registry checks are added; no measured speedup or visual parity is claimed until verified. No component styling change is intended. Keep default cn tables; no compiled source-specific table or build plugin yet.

## PR #47 validation

- Rebuilt the approved `d9f6b22` commit for comparison on localhost. The interaction, handoff, onboarding and checkout surfaces matched at 1440 × 960 and 390 × 844 with identical inputs and motion reduced. In the class comparison, `cn` merged the tested overrides and modifiers. It also removed `start-1 end-2` when a later `inset-x-4` replaced both.
- Browser sampling caught an instant first connector jump in Continuity. Updating the duration and progress in one commit lets the first jump animate. Forward and backward jumps moved one Connector Fill at a time. Reversing at 75 ms started from the same in-flight value, and the active step changed immediately.
- Seven alternating Continue and Back actions preserved the input and kept the control row within 1 CSS px of its start. Arrow keys moved focus without selecting, including RTL. Keyboard activation at either Continuity boundary focused the destination heading. Reduced motion removed the Stepper transitions and the panel animation. A narrow WebKit smoke test also passed.
- The real UI SDK bridge completed the five-action sample and respected existing name, currency and QR choices. Invalid currency blocked Review and now keeps the application's validation message visible. Final confirmation remains human. The action log is keyboard-scrollable. Automated axe checks passed in Continuity and the tested onboarding states.
- Installed all three items through the localhost namespace in initialized Base UI and Radix shadcn consumers on Node 22. Both passed TypeScript. A browser fixture using the installed file verified Base UI composition and that a stale async guard cannot move the user after a direct jump. Node 20 rejected `cn@0.5.2` with strict engine checking.
- Production builds referenced about 2.3–2.5 KiB more gzip-compressed initial JavaScript per tested route than `d9f6b22`. The route sample covered home, interactions, onboarding and checkout. `pnpm check` passed on Node 22 with 88 tests.
- The lightweight MDS dry run and local adoption check passed. The generated local bridge files are excluded from the public checkout. Physical mobile keyboards, screen readers and full panel reversal remain open. The draft is ready for the owner's visual review.

## V2 final refinement

The owner approved `b77468d` as the comparison baseline. The Stepper still owns ordered progress, selection and panel relationships. The app owns validation and workflow decisions. [shadcn Tabs](https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/bases/base/ui/tabs.tsx) demonstrates thin styling wrappers around a matching primitive. Base UI Tabs adds tab roles and roving tab stops. Stepper uses ordered-list semantics and arrow focus without selection. [Base UI useRender](https://base-ui.com/react/utils/use-render) continues to compose elements, props, events and refs.

- A single step index serves item and panel lookups. The root computes neighboring enabled steps once for both navigation controls. Stable collection context keeps Triggers and the List out of active-step updates that do not affect them. The public hooks retain their existing API.
- Automatic registration retains mount order and resolves after the initial commit, including through wrappers. Use explicit `steps` for data-driven reordering and complete server-rendered progress. Legacy `asChild` remains a deprecated compatibility path. Prefer `render` for new code. A removal would require a separately announced migration.
- Back and Continue share guard and button behavior. A pending result is ignored once its source, destination or external `disabled` prop changes. Pass workflow disablement to the Stepper control when using a custom `render` element. The button stays pending until validation settles.
- In the UI SDK lab, a replacement input event with no pointer or key event could arrive after preparation started and then be overwritten. The app now aborts on a person’s edit or navigation, and checks the active run again in controlled change callbacks. The reproduced edit remained in place, the run paused, and a new run resumed from the edited value. UI SDK remains an optional experiment outside the registry.

| Measure | Approved | Candidate |
| --- | ---: | ---: |
| Core source lines including blanks | 1,435 | 992 |
| Core source bytes | 40,764 | 32,703 |
| Minified core bundle | 47,543 B | 44,877 B |
| Gzipped core bundle | 17,859 B | 17,441 B |
| Trigger render callbacks across 80 explicit-step updates | 1,920 | 160 |
| Median time for 80 explicit-step updates | 43.9 ms | 22.9 ms |
| Label renders across 80 automatic-step updates | 1,920 | 160 |
| Median time for 80 automatic-step updates | 53.0 ms | 20.9 ms |

The isolated esbuild 0.28 bundle includes Base UI composition and `cn`, with React external. The production React 19 fixture ran on the same Chromium runner with 24 steps, stable children and alternating adjacent selections. Timings are medians of seven samples per case after warm-up. Explicit mount rendered 24 controls in both builds. Automatic mount rendered 48 because registration completes after the initial commit. These timings cover synchronous updates in the fixture. Browser paint, dynamic step-array recreation and wider jumps have different costs.

| Initial route JavaScript, gzip per referenced chunk | Approved | Candidate |
| --- | ---: | ---: |
| Home | 281,567 B | 281,567 B |
| Interactions lab | 229,955 B | 229,557 B |
| SDK onboarding lab | 259,246 B | 258,899 B |
| Subscription checkout | 253,659 B | 253,261 B |

`pnpm check` passed on Node 22 with 90 tests. The guard regression covers both directions and verifies that disabling then re-enabling a control still discards the older result. The infrastructure suite checks the single-file layout and registry output. It leaves the choice of private helper names to the implementation.

The paired production builds matched in 12 settled Chromium captures at 1440 × 960 and 390 × 844 with identical inputs. The homepage was compared after its gradient initialized. Chromium exercised rapid forward and back, retained input, inset focus, RTL and connector reversal from the in-flight fill. Reduced motion completed immediately. WebKit passed a narrow touch smoke test. The regenerated primitive installed and typechecked in Base UI and Radix shadcn consumers on Node 22. The installed fixture verified custom rendering, disabled links and discarded validation after a direct jump. Physical iOS keyboards and screen reader announcements remain open.

## Implicit registration stabilization

The [review finding](https://github.com/francozeta/stepper/pull/47#discussion_r4724781214) reproduced against `7dd530a`. Changing a mounted item's `disabled` or `value` made the effect remove and append the item. The registry now updates metadata against a stable mounted ID, preserving the entry's position. A real unmount still removes it. Selection remains app-owned. Explicit `steps` remains the source for intentional reordering.

The regression suite covers accessible numbering, arrow focus without selection, disabled-step skipping and re-enabling, and Back and Continue after a value replacement. It also covers distinct trigger and panel IDs for punctuated values and keyboard focus on an empty string value. Core size moved from 992 to 1,006 lines and from 17,441 to 17,532 gzip bytes in the same isolated bundle. The 24-step fixture had identical mount and navigation render counts in both builds. Its short runtime samples establish no speed improvement.

## Reduction pass — candidate

Baseline `93cef00`. Build the normalized ordered steps and first-occurrence lookup together instead of allocating an intermediate implicit array and scanning the steps again. Collect duplicate-value diagnostics in that same pass, only in development; preserve the deferred warning effect. This keeps the implicit registration contract, public types, styles, motion, composition aliases and navigation guards unchanged. The existing registry source and all three public registry payloads are kept in sync. A regression test covers duplicate diagnostics and first-occurrence lookup in explicit mode. No runtime or bundle improvement is claimed until measured; CI, consumer install and browser parity must be verified before merging. The private MDS bridge was unavailable in this review environment; the checked-in DESIGN.md was consulted. A possible MDS observation is to reuse a required indexing pass for diagnostics rather than adding a second traversal, provided behavior and diagnostics remain intact. This is not a validated general principle.

## Handoff and onboarding — interaction refinement

User feedback: requiring Read state, target selection and Request change exposes the simulator rather than demonstrating the benefit of shared intent. Handoff now reads its stage and revision when the person asks for help, then issues the next-stage request after a deliberate 1.2-second local simulation delay. The person can stop or edit/navigate; stale requests (including same-stage edits and leave/return) are rejected by the reducer. Both sources still use the same navigation policy. The interaction history remains a research aid. The SDK onboarding keeps the existing deterministic bridge and policies but replaces developer snapshot controls with one assist/stop action and a confirmation in the navigation row. No change to the distributed core or dependencies. The deliberate delay belongs to the local experiment, not a product default. Candidate for MDS: expose intent, not implementation. Private MDS bridge and local runtime unavailable; browser focus, mobile, reduced motion and visual parity pending. Reducer regression added; do not claim visual acceptance from CI alone.

## Intent continuity — integrated controls

The assistant action now sits with Back and Continue in both labs, with one status area and no additional debug surface in the onboarding. The SDK lab validates each action against the latest accepted draft rather than render-captured state, preserves deliberate human-cleared fields, and derives a new sample plan when resumed. A deliberate blank can require manual correction; no automatic retry or final submission. The existing local bridge remains allowlisted and opt-in. UI SDK's documented WebMCP registration exposes snapshot/query/act in compatible browsers (https://ui-sdk.dev/docs/agents/connect-an-agent/webmcp); this lab does not yet register those tools or establish external browser-agent access. Compare native keyboard/DOM navigation against semantic actions in a separate bounded experiment before proposing a registry adapter. No SDK or core change in this pass. Local runtime, physical device and visual checks unavailable; CI and browser checks pending. MDS candidate: keep assistance beside the action it supports, and distinguish readable state from authorized intent.

## Access paths — validation and comparison candidate

The UI SDK onboarding now uses a shared field-aware navigation issue for manual actions and the deterministic sample planner. The planner stops at a known validation boundary instead of issuing impossible future navigation. The SDK callback still validates every accepted live transition. Invalid inputs are associated with the status message via ARIA and use a visible error border; 16px mobile input text protects against iOS focus zoom. No core/API/dependency change. Regression fixtures cover the complete, blocked and resumed plans.

Compare at /drafts/onboarding using a fresh page per run: (1) manual keyboard or pointer, (2) browser automation using only accessible controls, (3) Assist using the actual local UI SDK bridge. Use Café Studio, PEN, QR enabled; stop at Review without confirming. Repeat with existing USD, invalid currency, deliberate clear, interruption, and narrow viewport. Record successful completion, action counts (distinguish high-level semantic calls from DOM events), recovery and elapsed time; do not compare a scripted bridge with an actual LLM as if they were equivalent. A true external-agent test needs a compatible runtime; WebMCP registration is intentionally not enabled in this pass. References: https://developer.chrome.com/docs/ai/webmcp/best-practices and https://www.w3.org/WAI/tutorials/forms/multi-page/. Browser comparison and screen-reader/device checks pending.

## Core — shared navigation intent

Promote the handoff finding into the existing navigation primitive, without adding agent-specific APIs or dependencies. A root-local intent clock invalidates older guarded requests when a newer valid direct or guarded request arrives, even before a controlled owner commits a value. Keep the control-local epoch for target/disabled changes and unmount. Pending controls expose aria-busy and data-pending for assistive technology and consumer styling; the default UI is unchanged. Pending validation is not forcibly canceled and a denied newer request does not revive an older one. The application still owns workflow validation, persistence and actual authorization. Regression tests cover competing guards and direct controlled requests. Registry source and embedded payloads updated together. CI and independent visual, screen-reader and performance checks are pending; no bundle savings claimed.

## Reproducible developer benchmark

Run `pnpm benchmark` in a full Git checkout with dependencies installed. The script reads the pinned owner-approved `b77468d` source directly from Git and compares it with the current core using identical installed React/Base UI/cn versions. No frozen duplicate implementation ships. It creates a temporary fixture and removes it after the run. CI runs it after the existing verification gates.

The test alternates ordering across seven samples, with 24 stable steps, 10 warm-up updates and 80 adjacent controlled updates per sample. It reports custom trigger render-callback counts and median elapsed time, then compares the requested destinations when a pending guard resolves after a newer direct controlled request. It asserts a lower callback count and no stale candidate request; it does not assert a timing threshold. These are development React/jsdom results, not a production browser frame-rate or total application latency benchmark. The earlier Chromium numbers remain separate historical evidence. Source bytes are not bundle bytes.

Next: repeat in production Chromium/WebKit with cold and warm loads, track compressed bundle cost in a minimal consumer, and compare equivalent capabilities against Dice UI, Stepperize and Ark UI without claiming untested superiority. Use the same fixtures and disclose adapter code, dependencies, versions and failures. Developer adoption is a separate question: measure time to first successful install and an independently implemented guarded form.

## Competitive review — 2026-11-27

CI [run 100](https://github.com/francozeta/stepper/actions/runs/46100276647) passed all 98 tests and the additional baseline comparison. Node 24.15.0, development React/jsdom, 24 steps, 80 updates, seven samples: 1,920 to 160 trigger callbacks, median 61.153 to 34.836 ms, source 40,764 to 33,980 bytes. In the controlled-request race, baseline emitted destinations [2, 1], candidate [2]. These are requests, not commits; no browser performance or competitive timing claim follows.

- [Stepperize v8](https://www.stepperize.com/docs/v8/core-concepts/navigation-lifecycle) has typed workflow data, atomic staged commits, async guards and cancellation with AbortSignal. A new navigation while pending returns a pending result; authoritative state updates cancel. It also publishes [performance measurements](https://www.stepperize.com/docs/v8/guides/performance), which must not be numerically compared with our different fixture. Prefer it when the app needs a workflow engine.
- [Dice UI Base](https://diceui.com/docs/components/base/stepper) has registry source, render composition, string values, validation, completion and keyboard activation options. Closest source-registry comparison; cancellation semantics still need execution.
- [Ark UI](https://ark-ui.com/docs/components/steps) exposes index-based control, linear policy, validity and skippability. It serves multiple frameworks and is headless. Async race behavior is unmeasured.
- [shadcn.io Steps for UI SDK](https://www.shadcn.io/ui/ui-sdk/steps) shows SDK-based step composition already exists; this is not proof of external-agent interoperability. Do not claim to be first.

Candidate differentiation: a small owned-source UI primitive with observable interruption behavior, reversible motion, and optional semantic access without workflow ownership. Test identical real components, not facsimiles. For each comparator pin source/package versions, distinguish native capabilities from adapter code, measure incremental minified/gzip size in the same minimal app, render work and timing with identical tasks, keyboard and accessible names, and async navigation outcomes (including newest request rejected, edit, route change, dynamic order and unmount). Test physical mobile and real agent separately. Record failures and situations where competitors are better. No new dependency, production release, or competitor performance claim in this pass.

## Browser comparison — executable candidate

An isolated [browser harness](../benchmarks/browser/README.md) adds actual Ark UI and Stepperize v8, native control and current Stepper to the same production React onboarding. The independent Browser comparison workflow installs pinned direct dependencies in runner temp, records the resolved lock and measures full gzip app bundles, adapter lines, seven controlled-update samples, required-field rejection, retained draft, external owner change during a guard and keyboard observation in desktop and mobile-emulated Chromium. The application-owned async adapter is explicit. Dice UI remains a separate real-registry fixture. No core or runtime dependencies change; results pending, no competitive claim.

## CI cost and browser runner correction

[Browser comparison run 1](https://github.com/francozeta/stepper/actions/runs/46100877816) installed dependencies but failed during browser installation: the pinned Playwright does not support Ubuntu 26.04 on x64. No comparative results were generated. The original runner was pinned to Ubuntu 24.04. Later Ubuntu 26.04.1 sandbox runs passed with Playwright 1.65.1. Keep the existing CI image for continuity until the newer image is verified in CI. Run the heavyweight workflow only on explicit workflow dispatch, cancel superseded runs on the same ref, and retain artifacts for seven days. Keep Verify and the short internal benchmark automatic. The new manual workflow requires its definition on the default branch for normal dispatch; the current draft is not merged. No rerun initiated. Stepper is public, so standard hosted runners are not a private-repository minutes saving; the opt-in policy reduces redundant work and artifact retention. Private repository pipelines are outside this change.

## First competitive Chromium run — 2026-11-27

[Captured measurements](../benchmarks/browser/results/2026-11-27-vercel.json) from revision `5cd44a9` in one temporary Vercel VM (1 vCPU, 2 GB RAM, Ubuntu 26.04.1, Node 24.22.3, Chromium 159.0.8154.6). Upgraded Playwright to 1.65.1 and installed its OS libraries only in the sandbox. All four integrations passed five checks in each profile (40/40); no page errors. ArrowRight moved focus to Preferences without selection only in our tested adapter; the other tested defaults left focus on Business. This is not a claim about all keyboard configurations.

| Integration | Full gzip bytes | Incremental vs native | Desktop median ms / 80 updates | Mobile emulation 4x median ms / 80 updates |
| --- | ---: | ---: | ---: | ---: |
| Native | 61,325 | 0 | 7.0 | 31.4 |
| Stepper | 78,528 | 17,203 | 26.7 | 130.3 |
| Ark UI | 69,311 | 7,986 | 52.6 | 173.4 |
| Stepperize | 66,695 | 5,370 | 27.6 | 90.0 |

Stepper is larger than both libraries; desktop medians are similar to Stepperize, mobile CPU emulation is slower than Stepperize. All integrations preserved the controlled owner change, including native and Ark with app-owned revision guards. Do not claim unique reliability or a significant desktop win from a single run. Native has fewer features. Compare incremental bundle composition with and without Base UI and cn, isolate context updates, benchmark equivalent features and randomized library order, and repeat on actual devices before release. The resolved transitive lock was not preserved from the disposable VM; direct versions and measured samples were captured. CI's original browser run is still failed; this is separate evidence. VM stopped after 123.976 seconds; no additional sandbox or runtime dependency changes.

## Performance candidate — native render path and attribution

The production browser result suggests inspecting composition overhead and bundle composition rather than deleting public features. Base UI useRender 1.4.1 documents enabled=false as skipping most internal work. The default host path now uses React.createElement and passes enabled=false; explicit render and legacy asChild still use the same Base UI hook. No hook order changes or separate wrapper component; a regression covers DOM identity and focus across equivalent render composition. Existing class merging, ARIA, pending guards, connector timing and registry contract stay intact. The Base UI dependency remains, so no bundle reduction is promised. Benchmark now builds the actual 5cd44a9 source and current source side by side, outputs esbuild metafiles and package-attributed minified bytes, and reverses execution order for the mobile profile. Pin Playwright 1.65.1 and correct recursive fixture copy now that results exist. Full Git history required. CI, visual and production browser comparison pending; do not infer speedup. No new sandbox in this pass.

## Second competitive Chromium run — native fast path

[Captured measurements](../benchmarks/browser/results/2026-11-27-vercel-v2.json) compare revision `4cc8f9e` against `5cd44a9` in the same disposable Vercel VM (1 vCPU, 2 GB, Node 24.22.3, Chromium 159.0.8154.6, Playwright 1.65.1). CI [run 105](https://github.com/francozeta/stepper/actions/runs/46101913695) passed 99 tests and the separate internal benchmark. All five production integrations passed five checks per profile (50/50), with no page errors.

| Integration | Full gzip bytes | Desktop median ms / 80 updates | Mobile 4x median ms / 80 updates |
| --- | ---: | ---: | ---: |
| Native | 61,325 | 4.8 | 23.1 |
| Stepper before | 78,528 | 21.7 | 89.6 |
| Stepper candidate | 78,554 | 19.0 | 81.9 |
| Ark UI | 69,311 | 32.1 | 104.7 |
| Stepperize | 66,695 | 18.0 | 61.2 |

Observed same-run medians are 12.4% lower on desktop and 8.6% lower on the throttled profile for the candidate. Samples overlap; this is directional evidence, not a statistically established gain. The candidate remains slower than Stepperize on the mobile profile and adds 26 gzip bytes. Do not compare across VM runs as if the hardware were identical. Both Stepper adapters moved focus without selecting the next step; the other tested defaults left focus on Business. All passed the shared onboarding and owner-change checks.

Minified byte attribution for the candidate: cn 26,840; Base UI React and utilities combined 4,142; application/adapter including Stepper source 16,742. cn is the largest identified non-React dependency, so investigate a supported lean class-merging strategy or consumer-provided class helper without breaking Tailwind overrides. These are esbuild output attributions, not independent gzip savings. Keep composition, motion and existing public API. No dependency replacement was attempted in this pass. Lock checksum and direct versions captured; complete transitive lock and raw metafiles were not retained before the disposable VM stopped. VM stopped after 90.347 seconds, 49.230 CPU-active seconds; 306.6 MB ingress. No further sandbox or core changes.

## Class-merging cost study — diagnosis, not a migration

The current Stepper has ten cn call sites. The second browser benchmark attributed 26,840 minified bytes to cn, not standalone gzip cost or necessarily incremental cost in an existing shadcn application. Official shadcn September 2026 guidance imports cn directly and declares the package in registry items. The pinned cn 0.5.2 [size notes](https://github.com/shadcn-ui/cn/blob/cn%400.5.2/docs/how-it-works.md) describe a ~10.5 KB gzip full entry vs ~8.6 KB for clsx + tailwind-merge; the speed trade-off is not a blanket network-size win. The [build guide](https://github.com/shadcn-ui/cn/blob/cn%400.5.2/docs/build-setup.md) supports app-specific tables and explicitly discourages shipping a fitted corpus to arbitrary library consumers.

Keep the public core and full default import unchanged. A copied registry component can opt into an app-owned helper that uses cn/engine and tables fitted to all installed source, theme and safelisted dynamic classes, but no mandatory compiler or source-only subset. A direct import elsewhere can retain the full entry even after introducing a compiled helper. Existing legacy clsx/tailwind-merge projects can pay for both mergers until migrated; measure those separately. Do not replace conflict resolution with string concatenation or add an independent merge engine.

Added an opt-in isolated size probe: `node cn-study.mjs` in the browser benchmark's installed disposable directory. It compares native and actual Stepper source with no shared helper, with a small shared full-cn consumer surface, and with app-fitted tables. It asserts ten representative override pairs against full cn. The fitted corpus intentionally contains both variants so the native/Stepper incremental measurement uses identical tables. It is a synthetic bundle fixture, not a full shadcn installation, CSS/render parity, or a runtime benchmark. No numbers yet: dependencies were not installed or run in this turn. Follow with actual installed shadcn Base UI and legacy consumers, custom Tailwind themes, arbitrary/RTL/responsive/state classes, visual checks and route chunk measurements before changing imports or dependencies. Do not run a new paid sandbox without owner approval.

## Class-merging study — measured consumer cost

[Captured synthetic size study](../benchmarks/browser/results/2026-11-27-cn-study.json), revision `829c87e`, one 1 vCPU/2 GB Vercel sandbox, Node 24.22.3, esbuild 0.28.1, React 19.2.5, Base UI 1.9.0, cn 0.5.2. No browser was installed. Production JS, gzip level 9. Native and Stepper share the same heading helper in non-plain cases; both fitted builds use the same source corpus.

| Consumer | Native gzip B | Stepper gzip B | Increment B |
| --- | ---: | ---: | ---: |
| Plain | 61,325 | 78,554 | 17,229 |
| Shared full cn | 72,549 | 78,605 | 6,056 |
| Shared fitted cn | 69,470 | 75,472 | 6,002 |
| Legacy + second full cn engine | 69,616 | 86,430 | 16,814 |
| Shared legacy helper | 69,616 | 75,706 | 6,090 |

The app-local compiled corpus retains 50/384 class groups, no warnings, 10/10 scanned merge output parity. Full app gzip drops 3,133 bytes vs shared full cn. Stepper adds 64.9% fewer bytes in the shared-full scenario than plain; this is a different baseline, not an improvement to the component itself. Legacy comparison uses clsx 2.1.1 and tailwind-merge 3.5.0. Sharing the legacy helper saves 10,724 bytes vs loading both engines, but only 9/10 tested class strings match full cn. The divergent pair is `start-1 end-2` + `inset-x-4`: cn returns `inset-x-4`; legacy returns all three. Do not claim identical rendered CSS or upgrade/downgrade automatic behavior. Record the difference rather than silently changing the component.

Decision: preserve default full cn and registry dependencies, no new runtime API. Since registry installs owned source, consumers with a consciously configured app-local helper can replace the import with their own helper, provided it matches the conflict contract and its scanning includes installed Stepper and theme classes. All imports within that consumer's route must converge on the same implementation to avoid pulling both full and compiled engines. Legacy replacement is not supported as parity-equivalent without visual and logical inset validation. The synthetic fixture is not a real installed shadcn app or chunk/network/runtime measurement. Next: real consumer validation and a matched shared-helper competitor comparison, before promoting size claims. Legacy optional experiment consolidated into `--legacy` flag, not rerun after consolidation. One sandbox stopped after 51.398 seconds, CPU active 13.104 s; no full lock retained, only base lock checksum. No new core changes, dependency changes, merge or release.

## Reactive work isolation — candidate

Keep item visual context independent of the owner callback. The root provides the current setValue separately; StepperTrigger and useStepperItem subscribe to both the visual data and action, while Indicator, Label, Description and Separator subscribe only to item visual data. No ref-based stale callback workaround or external store. Public useStepperItem still exposes the same fields and memoizes the combined object. A regression verifies both a custom action and native trigger call the latest controlled callback after owner replacement. Isolate the render-phase connector cursor update in the host StepperProgress component, rather than retrying the root navigation provider. Existing DOM, classes, motion, root-owned intent guards and implicit/explicit collection behavior are intended to remain unchanged. No dependencies added; registry sources and public JSON are updated together. Fix the prior benchmark page JSX apostrophe lint error. Browser harness now includes the actual 4cc8f9e fast-path revision so the incremental effect can be distinguished from earlier changes. CI, browser timing, visual validation and installed shadcn validation pending; no speed or bundle claim yet.

## Reactive isolation — measured and rejected

[Captured third run](../benchmarks/browser/results/2026-11-27-vercel-v3.json), candidate `d838361`, previous `4cc8f9e`, earlier `5cd44a9`. CI [109](https://github.com/francozeta/stepper/actions/runs/46103982751) passed 100 tests and the separate internal benchmark (1,920 → 160 callbacks vs the historical baseline). All six production integrations passed five checks per profile (60/60), no page errors. Same 1 vCPU/2 GB VM, Node 24.22.3, Chromium 159.0.8154.6, 4x mobile CPU slowdown, seven samples after two warmups.

| Integration | Full gzip bytes | Desktop median ms | Mobile median ms |
| --- | ---: | ---: | ---: |
| Native | 61,325 | 6.7 | 31.1 |
| Stepper before | 78,528 | 35.6 | 99.4 |
| Stepper previous | 78,554 | 35.2 | 124.3 |
| Reactive candidate | 78,593 | 30.8 | 166.4 |
| Ark UI | 69,311 | 50.7 | 218.3 |
| Stepperize | 66,695 | 43.1 | 99.4 |

The candidate's desktop median was 12.5% lower, but mobile median 33.9% higher than the immediately previous revision; gzip increased 39 bytes and core source grew from 34,330 to 35,375 bytes. The previous fast path also varied relative to the earlier baseline across runs; sample overlap and fixed/reversed order mean this is not established causal regression. Conservative decision: restore the previous verified core and all registry payloads byte-for-byte; retain new callback regression test, JSX lint correction, and measurements. Keep rejected revision accessible in Git, not in the default registry. Future benchmark can isolate the two experimental changes independently and counterbalance repeated runs before accepting extra context/providers. Do not add an external store or claim a performance win without evidence. VM stopped (121.639 s wall, 75.358 s active CPU). Full lock/metafiles not retained, direct versions, lock checksum and samples captured. No merge or release. Revert CI pending.

## Performance stage closure — evidence and acceptance

The restoration at `db95ad9` passed [CI #110](https://github.com/francozeta/stepper/actions/runs/46104203497). Keep the native fast path and full cn contract; no additional runtime abstraction or dependency change. Current evidence: 100-test suite (CI #109, with the extra callback regression retained in the restored candidate), exploratory Chromium runs, shared-cn synthetic cost of 6,056 gzip bytes, and one rejected reactive split with a worse observed throttled median. The same V2 revision varied across sessions, so neither causal diagnosis nor broad performance superiority is established. Do not optimize solely for repeated synchronous updates.

An opt-in interaction protocol adds round rotation (each variant occupies each position once per profile), actual Back click and guard-release timing to visible panel, two-frame proxy and CDP script/layout/style/task deltas. It checks draft retention and panel visibility, captures raw samples and per-profile median/p90. Browser automation and observer overhead remain; no INP or physical mobile claim. The new protocol is prepared but its browser execution remains pending. No extra paid sandbox for this closure. Historical V2/V3 and class-helper results remain linked on the research page. Accept a future optimization only with repeated counterbalanced same-environment runs, no behavioral regressions, no meaningful deterioration in throttled interactions, and a clear complexity/cost benefit. Treat the research stage as closed for review, not a V2 release gate passed. Still require actual shadcn install (Base UI and legacy), visual/reduced-motion/keyboard/physical WebKit and assistive-technology checks, and independent semantic-agent integration before broader adoption claims. No merge or release.

## Developer experience — real registry consumer

[Consumer install evidence](./consumer-install.md): shadcn CLI 4.8.2 installed the actual local public registry payload from 50871b2 in a disposable configured React/TypeScript consumer. Base Nova and Radix Nova (custom UI alias) both passed strict TypeScript and esbuild. Base-style transformation removed three internal asChild JSX attributes, silently breaking compatibility. Rename only the internal transport to legacyAsChild; public asChild and render remain unchanged. Reinstalled the patched payload with both styles; three internal attributes preserved, strict TypeScript and server static markup checks for custom trigger/content/next hosts passed. Source and all public mirrors updated. The full shadcn init/template, live namespace, demo/onboarding block, hydration, actual CSS and visual/physical device checks were not exercised. No browser downloaded. Also correct false API fallback callback documentation, unreachable quickstart final step, install prerequisites, alias and direct URL instructions. Fix Node test runner/Vitest collision: protocol unit tests passed in CI #112 but Vitest incorrectly discovered the Node suite. Exclude only that file from Vitest while keeping its explicit Node check. No merge or release. Final CI pending.
## V2 release review

Stepper adapts to the consumer's preset, theme, aliases and workflow. The [installed consumer checks](./consumer-install.md#pr-48-verification) cover the full advertised registry inventory. The API and Markdown guides show the same anatomy, custom-host migration and guard contract. Existing copied source can retain `asChild`. For new composition, use `render` and set `nativeButton={false}` for links. Review local source customizations before updating the installed file.

The [counterbalanced local run](../benchmarks/browser/results/2026-11-27-local-interactions.json) collected 15 samples per direction and profile for each implementation. Times below measure guard release or Back click to an observable visible panel. Each cell gives median / p90 in milliseconds.

| Case | Historical Stepper `5cd44a9` | Candidate `1e31336` |
| --- | ---: | ---: |
| Desktop, guard release | 3.7 / 4.8 | 4.4 / 5.4 |
| Desktop, Back | 3.2 / 5.2 | 3.3 / 4.4 |
| 390 px and CPU 4×, guard release | 21.6 / 34.5 | 26.8 / 35.5 |
| 390 px and CPU 4×, Back | 16.9 / 25.8 | 20.8 / 34.3 |

The complete Stepper fixture bundle measured 78,575 gzip bytes versus 78,540 for the historical fixture. At CPU 4×, Chrome DevTools averaged 200.5 ms of script, 14.8 ms of layout and 26.4 ms of style recalculation per candidate round of three cycles, including automation. A separate source-mapped CPU profile sampled 18 cycles per Stepper revision. In the candidate, React DOM accounted for about 608 ms of sampled leaf time and the primitive for about 99 ms, alongside substantial Playwright accessibility and geometry work. This exposed where the observed workload spent time and left the latency gap without a single established cause. The protocol uses emulated CPU, simulated validation and a DOM visibility observer on one host. Retain the [rejected V3 evidence](../benchmarks/browser/results/2026-11-27-vercel-v3.json) and the current accessible composition while the slowdown is monitored.

A production-shaped consumer installed Stepper in a separate Next.js 16/Tailwind v4 app. Its workspace form owns draft state, validation, a simulated asynchronous preferences check, and final confirmation. Chromium desktop and touch-emulated WebKit exercised initial server markup and hydration, keyboard focus, rapid navigation, stale validation after Back, form retention, a custom content host and reduced motion. The optional SDK lab executed its real local bridge for sample preparation, invalid currency, user-edited values and interruption/resume in both engines.

The independent workspace flow is a candidate shape for a Soma onboarding pilot. Establish the actual product stages and validation boundary before proposing an integration. The study used simulated decisions and synthetic data. Physical devices, manual assistive-technology checks, a live backend, and external-model agent access remain unverified.

The [final competitive validation](../benchmarks/browser/competitive-validation.md) extends the timing evidence with Dice UI, a shared app gate, cold startup, individual warm interactions and a focused probe of the original guard path. Keep this report with the earlier timing evidence when reviewing release readiness.
