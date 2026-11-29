# V2 release candidate

Current review: #50 (`release/v2` → `main`), consolidating the historical #47–#49 stack and the landing. Feature freeze: defect fixes and validation only. The current public registry stays supported; npm is a private ESM candidate, not a public install.

## Consumer gate

Run `node next-release-consumer.mjs` from benchmarks/browser/attribution after installing locked dependencies and Chromium. From the root run `pnpm install --frozen-lockfile`; in `benchmarks/browser/attribution` run `npm ci --ignore-scripts --no-audit --no-fund` and configure `STEPPER_CHROMIUM_EXECUTABLE` to a compatible local Chromium. The CI registry consumer gate checks each preset in a separate fresh fixture; it is not the integrated browser gate. The fixture installs the real tarball and shadcn registry JSON into an independent Next 16.2.4 app, builds production, checks server markup, hydration, actual Tailwind styles, Next Link guard defaults, shared intent, keyboard and retained draft. Simulated guard, Chromium only; no real backend or physical device claim.

Review installation docs and version/dist-tag separately. No production merge or publish without explicit approval. Private MDS bridge unavailable; checked-in DESIGN.md is the contract.

## Integrated validation

[Recorded result](../benchmarks/browser/results/2026-11-28-next-release-candidate.json) on `2183edd64665f6a346baf9b2aeb392676e9d06a7`. This is historical evidence from the stacked review, not a run against #50 HEAD. Re-run the consumer gate before release. The real shadcn 4.8.2 CLI installed the current registry JSON, preserving legacy composition props. Next 16.2.4 webpack production build and TypeScript passed; independent consumer used the actual 9,842 B private tarball. Initial HTML, client hydration, computed Tailwind styles, actual Next Link hash default prevention, draft retention, Enter, shared native/styled intent and stale guard discard passed at 390 and 1280 px with no captured browser errors.

First sandbox attempt failed a test assertion: flex items are blockified, so inline-flex computes as flex. The corrected check verifies flex display plus actual 36 px height and 12 px padding; rerun passed both viewports. The installed Next docs path did not resolve. The fixture follows the existing App Router server/client pattern and is verified by build/runtime, not a completed local guide review. One sandbox stopped after 224.642 s, 188.000 s active CPU, 441.76 MB ingress; cost unverified. No cross-route or real backend claim. No physical Safari/AT or screenshot parity claim.

CI #134 caught a public documentation registry-only assertion. Keep public installation focused on shadcn, move private npm CSS instructions to contributor notes, and rerun the existing test unchanged. The revised documentation and test correction do not modify the core or tarball. No merge or public publish. Feature freeze; review corrected CI, preview, migration notes and release version/tag with the owner.

## Consolidated release review

The release/v2 branch preserves the exact ancestry of #47, #48 and #49; it adds only the landing and its regression tests. The new pull request targets main directly for human, Codex and installed reviewer-bot review. Do not merge or publish until owner approval. The previous branches and reviews remain historical evidence.

Landing reference: [Vaul](https://vaul.emilkowal.ski/) — title, concise explanation, direct live interaction and documentation/source links. Keep Stepper's monochrome tokens and actual primitive, no hero effects or fake interaction. The demo simulates a local asynchronous check, does not send or persist data, and demonstrates Back during pending navigation, field retention and reset. The landing integration also updates public installation documentation; the later review fixes are tracked in #50.

### Landing refinement

Retain the compact Vaul-inspired layout but expose real installation commands directly, using the canonical public registry URL (no namespace setup required). Label the candidate V2 preview; the command follows the public deployment until release. The live demo now changes among numbered steps, a visual meter and a semantic outline without replacing the controlled Stepper root, draft, or in-flight guard. This is a composition demonstration, not a separate headless bundle benchmark. Accessible panel labels remain valid without a list. Preserve the previous keyboard/async tests and add presentation-switch coverage. No core change, package publication, or new dependencies. The private npm tarball remains in contributor docs. Owner visual review still required.
