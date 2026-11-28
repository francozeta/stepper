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
