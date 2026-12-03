# Editorial landing — autonomous handoff

Last verified: 2026-12-02, Lima (2026-12-03 UTC). Owner review is still required for release. This is a handoff for Alice (or another coding agent), not authorization to merge or promote.

## Start here

- Repository: https://github.com/francozeta/stepper
- Branch: `design/editorial-code-review`; [draft PR #56](https://github.com/francozeta/stepper/pull/56), based on `design/editorial-three-demos`.
- Approved direction and previous UI baseline: `ce316886b3f463d43709cc33a953c6cfac54b3f7`; the continuation below preserves the composition.
- [Current technical-proof candidate](https://stepper-8w96yusxb-franco-zetas-projects.vercel.app/#example), UI commit `3f34f2654b8ec07011bb6ba7c31a7517eed90c36`, deployment `dpl_2GGSrSVsKcmnvj7U2oa3nAqr2YC7` (BUILDING at documentation time). Local QA passed. [Previous action-continuity candidate](https://stepper-2dxj0fjdw-franco-zetas-projects.vercel.app/#example), UI commit `0b15cb54cb7418020ce1d287ce63a0b5403620a8`, deployment `dpl_C2PMWJGU6UjaZ5CiudKuCQJfqXvW` (local QA passed; deployment status BUILDING at documentation time). [Previous mobile refinement](https://stepper-nmd9xgp4t-franco-zetas-projects.vercel.app/#example) was READY. [Previous preview](https://stepper-ma70w9mca-franco-zetas-projects.vercel.app/#example) is retained for comparison. This is a candidate, not an approved production release.
- [Original editorial reference](https://stepper-9itwy2doy-franco-zetas-projects.vercel.app/#example). Its deployment was originally uploaded independently of Git. The corresponding pilot was recovered in `research/editorial-pilot`. Do not mistake the root Next.js app for this pilot.
- The public registry and main site remain unchanged. The pilot uses a vendored, pinned V2 fixture, `vendor/francozeta-stepper-0.9.0-beta.1-pilot.0.tgz`. It is not a public release.

## Product thesis and design constraints

Stepper is a composable navigation primitive for React, built on Base UI. Navigation and presentation are independent. A flow is not necessarily a sequence of numbered steps. Humans and agents should be able to navigate the same flow, interrupt pending operations and resume with state intact. The demo proves behavior, not a mandatory UI.

Keep one protagonist demo: Code Review. It was the direction the owner explicitly liked; the dashboard generator was not. A second demo is not necessary unless user testing demonstrates a communication gap. Do not turn this into a generic wizard, full dashboard, chatbot or GitHub clone. No obligatory rail, progress bar, numbered indicators, fixed business-stage labels, or decorative progress. The line numbers in the CSS diff represent source lines, not steps.

Keep the approved editorial hero: “Stepper is”, two definitions, Monolith and links. Preserve the editorial reading measure, copy order, installation controls and footer; changes outside the demo need owner review. The latest requested exception is the portfolio canvas background. Do not add headings, promotional badges, extra wrappers or new product copy without a concrete reason.

## Reference findings (observed, not copied)

The public rendered DOM and relevant computed styles were inspected in browser. This was not a complete audit of every route, JavaScript bundle or proprietary source.

- [Craft — Gustavo Fior](https://craft.gustavofior.com/): index uses a 640px reading column; compact controls, restrained typography, a layered contact shadow and faint interior highlights. [Button Press](https://craft.gustavofior.com/button-press): subtle .97 press scale, 32px reference control, no theatrical motion. [Nested Border Radius](https://craft.gustavofior.com/nested-border-radius): outer radius follows inner radius plus inset. [HTML Background](https://craft.gustavofior.com/html-background): paint the document canvas explicitly, including overscroll. [Image Outlines](https://craft.gustavofior.com/image-outlines): quiet inset edge. [Optical Alignment](https://craft.gustavofior.com/optical-alignment) and [Hover Restraint](https://craft.gustavofior.com/hover-restraint): avoid mechanical alignment and sluggish hover. Inline code uses mono, subtle surface, small radius. Adapt these principles rather than copying the site's identity or implementation.
- [Jakub — Details](https://jakub.kr/writing/details-that-make-interfaces-feel-better) and [Outtrue](https://jakub.kr/outtrue): contextual transformation, continuity, interruptibility, optical alignment, subtle multilayer shadows, editorial explanation before the example. Observed 36px controls, 200ms transitions in examples. Don't use layout reanimation where only one element should change.
- [Emil — Vaul](https://vaul.emilkowal.ski): one interaction is sufficient to introduce a primitive. Observed a 40px, pill-shaped demo button with an inset outline and contact shadow. Borrow clarity, not its landing layout.
- [Interfere Button](https://design.interfere.com/button/): observed Rounded medium 28px/6px radius/13px/500; Large 32px/8px radius/13px/500; XL 40px/8px. Use the Large proportions as a starting point; keep a 44px mobile target. Later feedback favored Craft's shadow and surface treatment over an unadorned Interfere button. No new design-system dependency was introduced.
- [Owner portfolio](https://francozeta.com): verified body uses `bg-neutral-950` (approximately #0a0a0a). Match its dark canvas, set both html and body backgrounds. Keep the Stepper hero typography as-is; do not silently switch to Geist.

## Current composition and behavior

`app/page.tsx`: hero unchanged in structure; one editorial intro, CodeReview, short explanation that the example does not prescribe a flow, existing install block and footer. No exterior demonstration figure/card. `app/globals.css`: --bg #0a0a0a and html background var(--bg). `app/code-review.css`: one raised .review-frame directly on canvas, #191919 surface; #111 diff; 20px frame radius, 8px diff radius; low-opacity interior highlights, small contact shadows. 14px desktop/12px mobile inset. Primary actions 32px desktop and 44px mobile, 8px radius, 13px medium weight, neutral light surface, subtle contact shadow and .97 press. Mobile text editor uses 16px font to avoid iOS zoom. Retain visible focus and reduced-motion override. These are current candidate values, not immutable tokens.

`app/code-review.tsx`: real `StepperProvider`, `StepperContent`, `StepperNext`, `useStepper` from the pinned fixture. States: review, edit, checked, applied. `Diff` and agent comment live outside changing panels so the diff DOM node persists; only the added line becomes an inline textarea. Focus the editor when entering edit; focus an accessible panel heading on other transitions. Keep status messages and labels. Store suggestion independently from navigation.

Initial CSS: `transition: all 300ms ease;` → `transition: opacity 150ms ease;`. The user edits the declaration, starts a 2100ms simulated asynchronous check, can interrupt and return to the same draft, then can correct, recheck and apply. The deliberately limited regex accepts opacity/color/transform/background-color, a numeric duration in ms or s, and ease. It is NOT a full CSS validator or actual code execution. Application is simulated; no repository is modified. The agent is simulated; no AI calls or tokens are needed.

Guard behavior: use StepperNext onBeforeNext; let the primitive manage pending state. Do NOT disable StepperNext merely because its check is running: an earlier regression showed that doing so invalidates the pending navigation. The generation counter and pending promise prevent obsolete results from changing draft/check status; setValue('review') invalidates the pending navigation. Preserve that test. Reset remounts provider and cleans up timer/promise. Invalid input renders a role=alert with explanatory prose and a selectable semantic pre/code example: `transition: opacity 150ms ease;`. Do not merge prose and example into one plain-text sentence.

## Iteration history

| UI commit | Result |
| --- | --- |
| PR #54 / 5409f28 | Publishing concept on wrong root landing; rejected as visual direction. Do not resume it. |
| PR #55 / 858e351 | Agent/dashboard playground on correct pilot, not chosen. First deployment failed because outputDirectory=out; retry READY. |
| 869370a | Initial code-review version; browser check found pending guard issue. |
| 0028f63 | Fixed pending guard ownership; Chromium 390/1280 passed; owner liked this first prototype. |
| 94df580 | Persistent inline diff, no whole-panel enter animation, optical hierarchy; Chromium 390/1280 and WebKit 390 passed. |
| 4a4aa71 | Interfere-inspired compact rounded buttons; Chromium 1280 and WebKit 390 passed. Owner requested a richer Craft-style shadow. |
| 2b01b04 | Craft-inspired exhibit and shadows; Chromium 1280/320 and WebKit 390 passed. Owner rejected the extra enclosing surface. |
| ce31688 | One surface, portfolio canvas, semantic code example for errors. Latest local build and three browser scenarios passed; preview READY, final aesthetic review pending. |

No merge into main or promotion to production took place.

## Follow-up: permanent browser checks and keyboard focus

The clipped Reset focus ring was reproduced with the original global outline:
the button sits 2px below the frame edge while its ring extended 6px out.
The demo now draws that ring inward. Pointer/default composition is unchanged.
`qa/code-review.mjs` covers this regression, keyboard order and editor focus,
empty and long declarations, the semantic error example, stale guard handling,
reset during a pending check, successful simulated application, diff identity,
responsive overflow, and keyboard expansion of the production prompt.
The [README](./README.md#browser-regression-suite) shows the isolated setup.

The exact local candidate passed Chromium 1280px and 320px and headless
WebKit 390px on Linux, with screenshots inspected at 320px and 1280px.
Physical iOS, VoiceOver and a full contrast/accessibility audit remain unverified.
The owner supplied GitHub Mobile review screenshots as a reference: the line
under discussion stays attached to the action. Keep that relationship through
the persistent inline diff; do not copy the full-screen comment sheet, tabs
or GitHub chrome into this one-surface demo.

## Follow-up: mobile correction without losing context

GitHub Mobile keeps the selected diff line attached to the review action; it
does not need to become a GitHub-style comment sheet in this demo. Keep the
editable line in the persistent diff, and place review controls immediately
below it. Render checking feedback and the recoverable code example after the
controls so a result never pushes the tap target away. Tie the error with
`aria-describedby` to the invalid editor and clear it when the text changes.
The lead-in now gives an exact interruption to try, then explains what Stepper
does versus what the app owns. Preserve the hero, single surface and installer.

Measured against `579e601` at 320px with the same rejected declaration: the
primary row moved down 78.375px when the error arrived; the new row stayed
14px below the diff through idle, pending and invalid (0px shift). Before and
after captures inspected. Static build and the permanent regression suite
passed in Chromium 320px / 1280px and headless WebKit 390px. Physical iPhone
and VoiceOver remain unverified. No added dependencies or primitive changes.

## Dependency maintenance (separate change)

The production dependency audit on Next 16.2.4 reported three affected package
entries: Next (critical), PostCSS (high), and sharp (high). Updating the pilot
only to Next 16.5.0 and regenerating its lock reduced the result of
`npm audit --omit=dev` to zero on 2026-12-03 UTC. This is an audit snapshot, not
a claim about exploitability or the root app. A clean install, static build
and the same three browser profiles passed against the upgraded candidate.
The root dependencies and vendored Stepper V2 fixture are unchanged.

## Reproduce and validate

Read repository AGENTS.md and local Next documentation before changes. Node 22 and npm ci, then npm run build inside research/editorial-pilot. Next 16.5.0, React 19.2.5, Base UI 1.4.1; package lock and fixture are pinned. Static export is generated under out for local serving. Use a local HTTP server for browser tests rather than relying on HMR; an earlier Turbopack sandbox attempt with a node_modules symlink outside root failed. Avoid symlinking outside the project root.

Run the following browser matrix against the exact candidate static build: Chromium 1280px, Chromium 320px, WebKit 390px. Also use Chromium 390px when changing focus or touch interaction. Use Playwright from an isolated QA environment, not a new production dependency. Test at reduced motion and normal motion where relevant.

1. Assert computed backgrounds of html and body are rgb(10,10,10), exactly one .review-frame and no .review-exhibit.
2. Click Edit suggestion. Confirm textarea “Suggested declaration” is visible and focused, mark the diff node and verify identity is unchanged across states.
3. Fill `mddtransitiongg: opacity 150ms ease;` (actual owner screenshot reproduction). Run check, expect role=alert containing pre > code exactly `transition: opacity 150ms ease;`; no Apply action before successful check.
4. Fill `transition: transform 200ms ease;`, run check, interrupt before completion, wait beyond 2100ms, open edit and assert exact draft survives; late result must not navigate.
5. Run check, wait for Apply suggestion, apply and check simulated success. Verify no horizontal overflow (scrollWidth <= innerWidth), no browser pageerror, and same diff node across states.
6. Reset, assert initial suggestion and controls. Check keyboard focus, tab order, press/reduced-motion, disabled and busy styles, 44px mobile hit target and error message readability. Capture actual screenshots at mobile/desktop; inspect them before calling visual QA complete.
7. Check installation command, independent copy controls, production prompt expansion by keyboard, footer links. Do not alter the install registry to pretend V2 is already published.

Last confirmed tests for ce31688: local npm run build, Chromium 1280 and 320, WebKit 390; exact canvas, single wrapper, invalid example, interruption, application, no overflow/page errors. Earlier iterations also tested DOM identity, focus and reset. The latest follow-up adds a checked-in suite; keep extending its coverage when a real regression is found. WebKit on Linux is not physical Safari/iOS or screen-reader testing. A screenshot of an actual phone was provided by the owner for the prior revision.

## Preview/deployment discipline

Vercel project `stepper-ui`, id `prj_REhCJHjuhaVRqWAXLXJX34E926Lb`, team `franco-zetas-projects`. Preview only. The pilot was deployed as source-file uploads, not a reliable branch-linked root deployment; explicitly map the source files from research/editorial-pilot. For a new deployment use Next framework, npm ci, npm run build, Node 22, default output directory (null), and pilot root relative to the uploaded file set. Do NOT force Vercel Output Directory to out; it failed NEXT_NO_ROUTES_MANIFEST looking for out/routes-manifest.json although Next compilation passed. Do not change production root or global settings to fix a preview. Preserve the vendored tarball and package-lock intact. If using file references, use verified hashes and bytes, not guessed source or incomplete/truncated Vercel file-content responses.

Confirm candidate commit and source correspondence, build, browser results, then deployment READY using Vercel status/logs. READY does not mean interaction tested on the remote URL; disclose if preview protection limits external QA. Report exact link, commit, PR and unresolved items. Reuse the existing sandbox `stepper-vite-pilot` only when needed, with 1 vCPU; stop sessions after validation. Avoid repeated speculative builds; stage changes into a single validated batch. Do not create a new repo or promote production.

## Autonomous next actions

1. Read this handoff and existing feedback first. Verify branch head and preview; if the owner has changed files, reconcile, don't overwrite.
2. Preserve the accepted concept and the single-container direction. Improve only small design details supported by an actual inspection, measurement or explicit feedback. Prefer deleting redundant CSS over adding endless overrides. Consolidate code-review.css carefully without altering visual output; keep changes reviewable.
3. Use the checked-in browser suite for regressions. Close the remaining real-device, screen-reader and contrast checks before release; keep tooling outside the shipped dependency graph.
4. Recheck dependency advisories independently when changing dependencies or closing the pilot. Do not run npm audit fix --force or update the pinned fixture blindly.
5. Submit one coherent change per iteration to PR #56, with a clear reason, measured before/after, test matrix and preview. Ask for owner feedback only at genuine design/release decisions; routine QA, cleanup and documentation can be handled autonomously within this scope.
6. Update this handoff whenever a candidate changes. Explicitly record what was observed vs inferred, approved vs pending, and what was not tested. Never claim production approval or merge without the owner.

The guiding question: does the interaction demonstrate that the developer owns the surface while Stepper owns navigation? If a change obscures that distinction, remove it.

## Follow-up: action continuity and COBE reference

Owner supplied https://cobe.vercel.app/ as a reference. Inspected public rendered DOM at 1280px and 390px. COBE puts an actual canvas directly in the hero (520px desktop, 320px wide mobile) and follows with Usage, API, Recipes, and Playground. Take the principle of a working primitive as the visual proof, with technical explanation afterward. Do not import its showcase pagination, globe visuals, heading scale, or extra demos into Stepper. Keep the approved hero and code review. A possible next exploration is a compact real API excerpt adjacent to the demo, subject to owner review and accurate pinned API.

At 320px in ec7b093 the review/edit action row was 14px below the diff; after interruption it was 60px below, and checked/applied 112.53125px below. Move all feedback below the action row, preserving the persistent diff and existing guard. Extend the regression suite to require the same relative offset after interruption, check and apply. Validation evidence is recorded separately once the exact candidate is built and tested.

Validation: Next 16.5.0 webpack static build and all three checked-in browser profiles passed, including action offset within 1px of the original 14px in interrupted, checked and applied states. Sandbox stopped. The first deployment request returned missing_files when reusing some file references; retry inlined the source text from the exact commit, retaining only the verified vendored tarball reference. Remote interaction and physical iOS still unverified.

## Follow-up: technical proof below Code Review

Following COBE's demo-to-usage hierarchy, add a concise V2 implementation excerpt after the existing contextual explanation. Reuse the pilot's shadcn-derived CodeBlock and existing Shiki dependency; highlighting is generated by a server component at build time. The excerpt deliberately omits surrounding app state and styling, is not a standalone install example, and uses the actual useStepper, setValue and StepperNext onBeforeNext API of the pinned V2 fixture. Keep it separate from the public-registry installer. No second demo or wrapper around the original surface. Validation: commit 3f34f2654b8ec07011bb6ba7c31a7517eed90c36 passed Next 16.5.0 webpack static build, TypeScript and all three checked-in browser profiles. Chromium 390px independently confirmed exact clipboard equality (345 characters), syntax highlighting and no internal code-block overflow. Physical iOS and remote interaction still unverified. The sandbox was stopped.


## Release convergence: archived baseline and final regression rerun

- Exact owner reference `dpl_H1Bo3xcu5Gq1NXKXD1NfMLZQm3td` is READY and preserved independently in `archive/editorial-approved-57tmx8r5j` at `8fd13a71d14512686cda2e70b657ae1f98c93730`. All 16 uploaded source files (including lockfile and private tarball) matched the SHA-1 file identifiers in Vercel against the sandbox copy. The archive branch points to the existing matching commit; the later `design/editorial-pilot` tip is not byte-identical. Do not deploy the archive as production.
- Candidate `dpl_2GGSrSVsKcmnvj7U2oa3nAqr2YC7` is READY: https://stepper-8w96yusxb-franco-zetas-projects.vercel.app/. All 21 source file hashes matched the sandbox candidate; four central UI files additionally matched the GitHub head `1e55bee94cc19462e95e23801adbec7666ddb2e2`. Both versions use the same vendored tarball hash. The checked-in browser suite was rerun successfully against the existing local static export: Chromium 1280px, Chromium 320px reduced motion, WebKit 390px reduced motion. No new build or deployment was triggered manually. Remote browser interaction, physical iOS/Android, screen readers and full contrast audit remain open. Sandbox stopped after the rerun.
- PR #50 `06c047423a74de8aa59cc1d36112365b8435648b`: GitHub Actions Verify job for run `46444599743` completed successfully; Vercel commit status success. Prior 125-test suite, independent consumer tests and private package verification are recorded in the PR, not newly executed here. No speed claim: cold startup remains variable.
- Keep the single Code Review candidate and freeze visual scope pending owner approval; no speculative new sections. The registry-first release candidate is distinct from the future npm-first + editable registry migration (issue #52). The latter remains unimplemented in full and must not be advertised as published. Reconcile release docs and integration into the real Next.js site before rollout, then validate physical accessibility and obtain owner approval. No main merge, production promotion, or npm publish.
