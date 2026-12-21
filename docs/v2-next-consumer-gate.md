# Next consumer release gate (#52)

The editorial demo is frozen in the parent candidate. This branch adds a repeatable independent Next App Router consumer of the actual private tarball before changing package ownership. It uses a real Next production build, strict TypeScript, server HTML without JavaScript, client hydration, mixed headless/styled/root imports, retained inputs, stale guard resolution, rejection recovery, keyboard and zero runtime errors. The fixture has no Tailwind or registry source. It does not prove CSS parity, React 18, Vite, physical-device or screen-reader compatibility.

From a frozen root install and the attribution workspace with Playwright/Chromium installed:

```sh
cd benchmarks/browser/attribution
STEPPER_NPM_RELEASE_VERSION=0.9.0-beta.1 node package-next-consumer.mjs
```

The temporary consumer pins direct dependencies and optionally retains its generated lock with STEPPER_EVIDENCE_DIR. The explicit beta version tests the publishable candidate without publishing it. No AST rewrite or registry changes. Keep this contract green while migrating explicit source modules. Security advisories for the website remain a separate gate.
