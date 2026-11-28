# V2 release candidate

Stacked review: #47 → #48 → #49. No new features. The #49 branch contains the two earlier branches; review integration without changing main. All three must be reviewed before final release. The current public registry stays supported; npm is a private ESM candidate, not a public install.

## Consumer gate

Run `node next-release-consumer.mjs` from benchmarks/browser/attribution after installing locked dependencies and Chromium. Root repository dependencies (or pinned compiler/types from the previous distribution probe) are required for packing. The fixture installs the real tarball and shadcn registry JSON into an independent Next 16.2.4 app, builds production, checks server markup, hydration, actual Tailwind styles, Next Link guard defaults, shared intent, keyboard and retained draft. Simulated guard, Chromium only; no real backend or physical device claim.

Review installation docs and version/dist-tag separately. No production merge or publish without explicit approval. Private MDS bridge unavailable; checked-in DESIGN.md is the contract.
