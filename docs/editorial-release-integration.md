# Editorial integration — release review

Base: 06c047423a74de8aa59cc1d36112365b8435648b (PR #50). Design source: a645f2a867f5de14cdc53f726bbe0d87d12db990 (PR #56). Exact original baseline: archive/editorial-approved-57tmx8r5j. No change to the public primitive, registry, redirects, documentation routes, dependency lock or release version. The home route now consumes the canonical Stepper source directly, not a vendored package; the same demo and hero content remain. The native render host removes default styled Next-button classes. Base Nova code-block slots and clipboard semantics are retained with editorial CSS rather than activating its Tailwind utilities. Styles are scoped to the home element; document canvas rules require that element to be present, avoiding retained CSS leakage on docs navigation. The public registry command continues to target the current published registry; the internal docs link stays within the candidate site.

## Verification gates

- Run pnpm check, the registry consumer suite, and scripts/qa-editorial.mjs against a production Next build. For the browser runner set PLAYWRIGHT_MODULE to an isolated Playwright installation and EDITORIAL_URL to the candidate origin. Compare the hero, demo, code excerpt and installer at 320/390/1280px with the archived and editorial candidate previews. Check the docs route after client-side navigation; there must be no editorial style leakage. Inspect actual iOS and Android and VoiceOver/NVDA separately.
- Run root dependency audit and address relevant advisories in a separate change; the pilot-only update does not cover root Next dependencies.
- Preserve existing registry URLs and validate content negotiation before rollout. No merge, tag, promotion, or npm publication before owner authorization.

## Focused Codex follow-up

Issue #52 is a separate package-boundary change. Do not couple it to visual integration. Replace AST extraction with explicit canonical React/navigation/primitives modules only after preserving one shared context, compatible public exports and the legacy registry source/install paths. Verify actual packed artifacts in independent Vite and Next consumers, strict TS, SSR/hydration, keyboard/focus, obsolete async guard resolution/rejection and retained panels. Compare equivalent bundles, not source LOC. Do not publish or advertise npm installation before authorization. See docs/v2-distribution.md and docs/v2-review.md for existing evidence and deferred findings.

Status at creation: integration source prepared; integrated CI, build and visual parity are not yet verified. The standalone editorial pilot passed its previously recorded browser tests; that does not certify this branch.


## Owner refinement: autonomous CSS specimen

Replace the reset/replay control and agent ornament with a noninteractive button specimen in the existing button.css header. It illustrates the current proposed declaration on first visibility, and the validated declaration after Apply. Uses a real CSS transition, one finite pulse, visibility gating, and respects prefers-reduced-motion; durations above 1s remain static to avoid a long automatic distraction. No automatic navigation or draft changes. Remove the redundant path and nested result cards. Keep the meaningful Edit again action; the async guard and canonical primitive remain unchanged. References: Craft Button Press and Interruptibility, Jakub's Details and Animating Icons, Emil's purposeful animation. Browser regression suite now checks absence of replay/reset, retained diff identity, reduced motion, specimen property, and application. No production changes.


## Owner correction — full autonomous demonstration

The previous header specimen misunderstood the requested animation. Remove it entirely. When the existing code review frame enters the viewport, guide the actual Stepper interaction through edit (change 150ms to 180ms), check, interruption, retained edit, retry and simulated apply. Use the same real controls/guard; no separate illustration, replay, fake cursor or new dependencies. A finite pass ends in the applied state. Any pointer, keyboard, focus, or trusted click takes ownership; leaving the viewport or hiding the document stops the guide. Reduced motion keeps the initial manual demo. Autoplay does not focus inputs or announce status automatically. The hero stays unchanged. References consulted: Craft Interruptibility, Emil Great Animations, Jakub Details and Less is more. The isolated browser suite covers guided flow, no focus theft, interruption, retained edit and keyboard takeover.


## Owner refinement — manual console

Supersedes autoplay: remove guided timing, observer, synthetic clicks and special focus bypass. Keep the real Stepper and explicit user actions. The integrated console shows the last three actual local check events (info/pass/skip/fail), no invented commands or timing, and a descriptive validation hint. Use text labels and restrained colors; no new container card, control, animations, dependencies or primitive edits. Keep the header free of Replay/Reset/specimen. The console is a polite live log and errors remain associated with the editor. Browser tests verify idle state after time passes, error, interruption without obsolete success, retained edit, successful apply and bounded log. Hero untouched.


## Owner design freeze — manual review baseline

Supersedes the three preceding experiments. Restore the compact b354a27 composition exactly except remove the header specimen and its animation, retain manual controls, inline status and validation, no console, no replay/reset, no automatic sequence. Keep the hero unchanged. Freeze demo design unless the owner explicitly requests a correction. Outside the demo, shorten installation copy and agent prompt, link directly to installation docs; still use the live public registry, not a fictional npm command. Next stage: independent package/registry contract checks and security remediation, separate from editorial changes. Do not publish or merge to main.
