# Changelog

## Unreleased — Stepper V2 registry candidate

- Stepper uses Base UI for `render` composition and keeps legacy `asChild` hosts. Composed controls forward refs and retain native button defaults.
- Next and Previous guards share a navigation intent with native controls. Obsolete decisions are discarded, current errors are reported, and pending styled controls retain keyboard focus.
- Inactive mounted panels preserve form state and stay out of the focus order. Long step labels wrap inside their triggers.
- `stepper` is the only catalog entry. Previously published demo and onboarding URLs are deprecated compatibility endpoints. Examples remain available in the docs.
- See the [upgrade guide](https://francozeta-stepper.vercel.app/docs/installation#upgrade-from-the-previous-registry) and [release checklist](docs/v2-release-candidate.md).

## [0.8.0](https://github.com/francozeta/stepper/compare/v0.7.2...v0.8.0) (2026-05-04)


### Features

* **web:** add SVG icons and update layout metadata ([7869e44](https://github.com/francozeta/stepper/commit/7869e4484d062e57158bd2ecc6986a7400123319))

## [0.7.2](https://github.com/francozeta/stepper/compare/v0.7.1...v0.7.2) (2026-05-02)


### Bug Fixes

* keep release feed aligned with registry version ([0064bc6](https://github.com/francozeta/stepper/commit/0064bc63bedaf35ff0eab5090a9d9ae539fd81a9))

## [0.7.1](https://github.com/francozeta/stepper/compare/v0.7.0...v0.7.1) (2026-05-02)


### Documentation

* align changelog with registry v0.7.0 ([449b273](https://github.com/francozeta/stepper/commit/449b27392315423200c837b5df0c2c51f623cc0b))

## [0.7.0](https://github.com/francozeta/stepper/compare/v0.6.2...v0.7.0) (2026-05-02)


### Features

* add release candidate 0.6.2 with new warnings and documentation updates ([4114d37](https://github.com/francozeta/stepper/commit/4114d37ce88d6b422b65748737fe7603c0ce16a0))

## [0.6.2](https://github.com/francozeta/stepper/compare/v0.6.1...v0.6.2) (2026-05-02)


### Bug Fixes

* enhance CopyButton and Docs components with improved responsiveness and functionality ([e3dc743](https://github.com/francozeta/stepper/commit/e3dc743886149220e9ea6857e65e38a7487e833b))
* enhance stepper functionality with duplicate value checks and context management ([7ac3d6c](https://github.com/francozeta/stepper/commit/7ac3d6c03f7aa3c142e92d094a2c6ceb35e26e76))

## [0.6.1](https://github.com/francozeta/stepper/compare/v0.6.0...v0.6.1) (2026-05-02)


### Tests

* add validation for Stepper primitive markers in registry output ([d1655f2](https://github.com/francozeta/stepper/commit/d1655f2a0731669bd99372fb573c28bf2ce2b153))

## [0.6.0](https://github.com/francozeta/stepper/compare/v0.5.0...v0.6.0) (2026-05-02)


### Features

* **docs:** refactor documentation components and integrate fumadocs for improved TOC handling ([266ae02](https://github.com/francozeta/stepper/commit/266ae023d32fde193e37f4bb453e8d8af5991bdb))
* **stepper:** enhance stepper navigation with guards and keyboard support ([738796f](https://github.com/francozeta/stepper/commit/738796f292daa714dfb3c5a6625a30254ead4328))


### Bug Fixes

* implement controlled fallback synchronization logic ([8a20696](https://github.com/francozeta/stepper/commit/8a20696b733327987c697533b3790a28fe4c870f))

## [0.5.0](https://github.com/francozeta/stepper/compare/v0.4.1...v0.5.0) (2026-05-02)


### Features

* **release:** add pull request title pattern to changelog configuration ([06e1460](https://github.com/francozeta/stepper/commit/06e146040f9ea0fabd499a603e6ed9ec22e37331))
* **release:** add release automation workflow and configuration ([c745d5e](https://github.com/francozeta/stepper/commit/c745d5ed26fcbcf4c0a20b84e5b4c9d49e6f49f4))


### Refactors

* update pnpm workspace configuration and remove package build tasks ([7be2ad4](https://github.com/francozeta/stepper/commit/7be2ad4f707f842c464e118ce1d7b1e444362d83))

## 0.4.1 - 2026-05-01

### Changed

- Repositioned Stepper as a shadcn registry component.
- Simplified the public documentation around one install flow: copy the source into `components/ui/stepper.tsx`.
- Removed the alternate runtime dependency story from the docs, README, generated Markdown, and install UI.
- Renamed the release workflow to a verify workflow that runs `pnpm check`.

### Removed

- Removed the publishable wrapper folder.
- Removed the release automation that published to external registries.
- Removed the runtime build scripts, CSS checks, and distribution-specific TypeScript/tsup configuration.

## 0.4.0 - 2026-05-01

### Changed

- Added the MDX documentation site with pages for overview, getting started, API, examples, forms, recipes, styling, and changelog.
- Added root-level shadcn registry URLs at `/registry.json`, `/stepper.json`, and `/stepper-demo.json`.
- Added Markdown, RSS, and AI handoff surfaces for docs pages.

## 0.3.2 - 2026-05-01

### Fixed

- Published the registry index and component item at root-level JSON URLs.
- Kept `/r/registry.json` and `/r/stepper.json` as compatibility rewrites for older links.

## 0.1.0 - 2026-05-01

### Added

- Added the first composable Stepper primitive with controlled and uncontrolled state.
- Added horizontal and vertical layouts, content panels, navigation helpers, and `asChild` composition.
- Added data attributes for active, completed, disabled, error, and positional styling.
