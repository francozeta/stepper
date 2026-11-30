# Stepper V2 release candidate

[PR #50](https://github.com/francozeta/stepper/pull/50) on `release/v2` consolidates #47–#49. The release promises a single editable Stepper primitive with interruptible navigation and flexible presentation. The maintainer authorizes the release and production rollout separately.

## Distribution and upgrade

- The catalog at `/registry.json` lists `stepper`. Install it from `/stepper.json` or `@stepper/stepper`. `/r/stepper.json` and the older namespace paths continue to work.
- `stepper-demo` and `stepper-intent-onboarding` were already published in `v0.9.0-beta.0`. Their flat and `/r/` URLs are deprecated and stay available through V2. Each fixture uses the same generated Stepper source. New workflows should use the primitive and adapt the documentation examples.
- Base Nova and Radix Nova are the verified shadcn presets. The registry uses the consumer's UI alias and Tailwind CSS v4 tokens. Node.js 22+ is required by `cn`. The release gate uses React and React DOM 19.2.5.
- The private ESM tarball tests a shared context between headless and styled entrypoints. It is a contributor artifact. V2 ships through the registry and has no npm dist-tag. The recommended GitHub prerelease tag is `v0.9.0-beta.1`, following the existing beta series. The version proposal needs owner approval.

[Installation and migration](../content/docs/installation.mdx) · [Examples](../content/docs/blocks.mdx) · [Unreleased changelog](../CHANGELOG.md)

## Public API and compatibility

- `Stepper` supports `defaultValue` for local state and `steps`, `value`, and `onValueChange` for controlled flows. Step IDs must be unique. With a missing or disabled selection, the first enabled step is displayed without emitting a change. With no enabled steps, there is no active panel. Use explicit `steps` when changing the order of mounted items.
- The list, item, trigger, indicator, label, description, separator, content, Previous and Next parts keep their public names and established `data-slot` attributes. Triggers expose the current step and support arrows, Home and End for focus. Native activation selects an enabled step.
- Existing `asChild` composition remains supported. Base UI `render` is preferred for new compositions. Spread the provided props and forward the ref to the real host. Set `nativeButton={false}` for links. A host handler can prevent Stepper navigation with `event.preventDefault()`.
- `StepperContent` uses the matching trigger as its accessible name. Supply `aria-label` or `aria-labelledby` when omitting that trigger. `keepMounted` and its alias `forceMount` retain inactive children with hidden, inert panels. If fields inside a retained panel belong to a surrounding form, the application still owns native constraint validation and submission.
- Guards belong to their controls. While pending, styled controls expose busy and disabled state and suppress repeats. Eligible newer requests, committed changes to the source or destination, disablement, and unmount can invalidate pending decisions. Current guard exceptions call `onGuardError` or log to the console. An obsolete rejection is discarded. The app handles native link or submit actions after guard acceptance and owns external cancellation, permissions, and persistence.
- `useStepper` and `useStepperItem` read the shared Stepper state. The experimental `StepperProvider` and `useStepperNavigation` allow explicit steps and app-owned controls, with the same navigation engine. The provider renders no root or animated connector cursor. Custom controls own their host, accessible name and focus policy.

[API reference](../content/docs/api.mdx) · [Private distribution](v2-distribution.md)

## Verification checklist

- [ ] Record the exact candidate SHA, environment, resolved locks, commands, failures, and known scope. Review the [PR thread audit](v2-review.md); confirm any new findings against the current head.
- [ ] Run `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm benchmark`, and the CI protocol checks. Check the generated core mirrors and public index. Verify the green GitHub Actions run for that SHA.
- [ ] Start the production build locally. Run `pnpm registry:consumer` with `STEPPER_REGISTRY_URL` pointing at it. Verify the canonical path, namespace and compatibility endpoints.
- [ ] Install the attribution fixture lock with `npm ci --ignore-scripts --no-audit --no-fund` under `benchmarks/browser/attribution`. Install Playwright's Chromium shell, Firefox and WebKit using `npx playwright install --with-deps --only-shell chromium firefox webkit` on a supported test host. Run `node navigation-contract.mjs`, `node anatomy-contract.mjs`, `node guard-boundary.mjs`, `node package-consumer.mjs` and `STEPPER_BROWSERS=chromium,firefox,webkit node next-release-consumer.mjs`. Use an absolute `STEPPER_EVIDENCE_DIR` to retain isolated lockfiles. `STEPPER_CHROMIUM_EXECUTABLE` can point to a compatible local Chromium.
- [ ] Review the preview and preceding baseline with the same inputs. Approve the visual presentation and confirm the candidate preview serves the same registry source.
- [ ] **Physical devices.** Run the flow on an iPhone in Safari and a narrow Android browser. Check tapping, rotation, virtual keyboard zoom and scrolling, and Back during pending validation. Record OS, browser and failures separately.
- [ ] **Screen readers.** Use VoiceOver with iOS Safari and NVDA with Firefox on Windows. Check list and panel names, current and disabled state, pending and error feedback, focus order, and access to the active panel after moving. Automated roles and Playwright WebKit do not cover these checks.
- [ ] Confirm the beta tag and compatibility window, archive the prior deployment reference, and obtain owner authorization before merging, tagging or deploying.

The [previous integrated run](../benchmarks/browser/results/2026-11-28-next-release-candidate.json) tested `2183edd64665f6a346baf9b2aeb392676e9d06a7`. It predates the landing and final hardening. It remains historical evidence for the fixture, which uses simulated validation and a local Next.js router.

## Rollback

Record the last known-good production deployment and tag before an authorized rollout. If a registry artifact or site flow breaks, restore the prior deployment and verify the catalog, canonical item, both legacy aliases, and rendered docs. Revert the integration on `main` with the maintainer's approval and repeat the production and registry checks before a new rollout. Keep published tags immutable and mark a withdrawn GitHub prerelease accordingly. There is no npm channel to move.

Rollback changes what new registry installs receive. Consumers who already copied the new source should restore their previous file from Git, or compare against the prior tag's `public/stepper.json` and carry their local edits forward. Recheck guards and form defaults after reverting the component.
