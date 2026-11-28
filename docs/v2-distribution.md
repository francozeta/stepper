# V2 distribution candidate

This closes the presentation-boundary research with a private ESM tarball, not a public release. Canonical source remains components/ui/stepper.tsx; the package build partitions top-level declarations using TypeScript's AST and emits JavaScript and declarations via the existing TypeScript dependency. Registry remains one file. The physical core module has only React runtime imports. Both entrypoints share exactly one core/context module. Existing production displayName assignments remain in the styled module; the provider gets an explicit name in the package.

Root and /styled expose the full existing API for historical npm compatibility; /headless is the opt-in explicit provider and navigation hooks. React/React DOM are peers (React 19 range); Base UI and cn are dependencies so styled installation is not broken. Headless excludes them from its browser output, not necessarily from node_modules. ESM only; no CJS/React 18 promise. Styled users must scan package classes in Tailwind. Precompiled CSS, a second state engine, new runtime dependencies and public publish are out of scope.

```sh
pnpm install --frozen-lockfile
node scripts/build-stepper-package.mjs
# private tarball in build/package
cd benchmarks/browser/attribution
npm ci --ignore-scripts --no-audit --no-fund
npx playwright install --with-deps --only-shell chromium
node package-consumer.mjs
```

The disposable consumer is outside the repository and installs the actual tarball with pinned direct React/Base UI/cn and TS versions. It checks strict consumer typing, root/styled identity, all public display names, server rendering, native/styled shared navigation, rejection/retry, stale success, keyboard and headless dependency attribution. Not a full Next.js app, physical Safari or visual parity test. No timing claim. The final release candidate still requires review of #47/#48/#49 integration and registry/real consumer checks. No publish until owner approval.

## Recorded candidate — November 28, 2026

[Independent package result](../benchmarks/browser/results/2026-11-28-v2-distribution.json). Revision `7bcf48c8179f52641dba8265107187ff6ff5e53e` passed [Verify #132](https://github.com/francozeta/stepper/actions/runs/46200668988), including the new private pack step under the frozen root lock, existing tests, production build and benchmark.

Vercel Sandbox built the package using the locked attribution workspace plus pinned TypeScript 5.9.3 and React/Node declaration packages. The installed consumer lived outside the repository, with direct dependencies pinned but without a separately frozen consumer lock. Its actual tarball contained nine files (9,842 B compressed / 41,096 B unpacked), strict TypeScript checks passed, all 12 component display names were preserved in Node, root/styled aliases and headless context exports were identical, SSR rendered, and Chromium 159 passed mixed native/styled navigation, failed guard recovery, stale success rejection, Enter and no page errors.

The tiny headless fixture was 61,973 B gzip vs 60,622 B for native React (+1,351 B); no Base UI or cn bytes were attributed. The mixed fixture was 78,704 B gzip and retained both dependencies; it is a different fixture, not a direct comparison. No claim of speed or universal bundle size. Sandbox stopped after 62.422 s, 37.389 s active CPU and 305.87 MB ingress; monetary cost unverified.

## Release boundary

Close the exploratory presentation/distribution stage on this evidence. Do not open a new architecture experiment merely to reduce another number. Use the next stage for integrated review: verify #47/#48/#49 compatibility, install the combined registry and tarball in a real Next.js consumer, confirm CSS and hydration, review migration and installation docs, and decide the public package version/dist-tag with the owner. Keep the experimental package private and no production merge or publish until approved. MDS bridge remains unavailable; checked-in contracts used.

## Local styled consumer CSS

After installing the private tarball locally, include the package classes in Tailwind v4 scanning. In app/globals.css (adjust relative path for your project):

```css
@source "../node_modules/@francozeta/stepper/dist";
```

The registry source is already in the application. Keep this instruction in contributor/release notes until npm is public; do not advertise a public package install prematurely.
