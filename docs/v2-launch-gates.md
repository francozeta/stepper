# Stepper V2 launch gates

Owner direction: one editable `stepper.tsx` as the registry product and a complementary npm package from the same canonical source. No publish, tag, merge to main or production promotion until the exact integrated candidate passes the gates and owner authorizes release. Do not ship a second state machine or demo in npm. This plan is a proposal for the release candidate, not an announcement.

## 0 — Baseline and provenance (audited)

- `main` 6913296 still serves the previous Radix + local utils registry. `release/v2` 06c047423a74de8aa59cc1d36112365b8435648b (PR #50) is the actual Base UI candidate; `design/editorial-code-review` 1e55bee (PR #56) holds the approved-direction standalone landing. Its most recent preview https://stepper-8w96yusxb-franco-zetas-projects.vercel.app/#example was READY. The landing fixture is a separate pinned tarball, not evidence of byte parity with the release candidate.
- The public npm package @francozeta/stepper was queried on 2026-12-03 UTC: latest 0.4.1; no 0.9.0 beta yet. Proposed prerelease version 0.9.0-beta.1 matches the existing GitHub beta series. Confirm version, scope rights and release authorization before publishing. Do not move latest automatically.
- Registry source: components/ui/stepper.tsx (1,139 lines). Only imports React, @base-ui/react/use-render, cn. Public catalog lists stepper only; one installed file, Base UI and cn declared. Legacy published demo URLs remain compatibility-only, not promoted.
- Existing private artifact on exact 06c0474: 9,963 B packed/41,282 B unpacked, nine files, registry parity passed. Independent tarball consumer passed typecheck, SSR, root/styled/headless context identity, rejected guard recovery, stale success discard, keyboard and no browser errors in Chromium. Headless gzip 61,996 B vs native 60,622 B; mixed 78,762 B (different fixture), no Base UI/cn in headless browser output. Node v24.22.3 and TypeScript 5.9.3, locked attribution fixture; root build dependencies reused from isolated pilot, not full frozen root check. Not universal performance evidence.

## 1 — Distribution gate (this PR)

- Keep canonical TSX and existing API. Source registry exports one editable file, npm emits only compiled ESM + declaration files, README, LICENSE and manifest. Root and /styled remain aliases, /headless shares one context and does not bundle cn/Base UI in headless usage. cn is a runtime dependency for styled; no local alias, Radix, UI SDK, site or demo runtime dependency. Node >=22, React/DOM ^19.2.5; no untested React 18/CJS promise.
- Existing private research build is default. An explicit --release-version=0.9.0-beta.1 produces a pack-only, public-scope beta candidate with publishConfig tag beta; no command publishes. Stable flag rejected. Verify manifest, archive allowlist, registry byte equality, exports/types/client directives and dependencies in CI.
- Execute the actual beta artifact through the independent consumer (STEPPER_NPM_RELEASE_VERSION=0.9.0-beta.1 node package-consumer.mjs). Review npm metadata, README, style scanning and historical public package compatibility; record migration from asChild to render and changed API if needed.

## 2 — Landing integration

- Preserve hero, editorial width, #0a0a0a canvas, single Code Review surface, inline diff, feedback below actions and technical excerpt. Do not copy COBE's pagination or add mandatory progress UI. Retain installer/links, remove stale claims about the private fixture only when real artifact parity is proven.
- Bring the reviewed pilot changes into a focused integration branch based on the V2 release candidate. Do not merge unrelated root homepage experiments. Replace fixture with the actual release source/package; prove behavior and rendered API excerpt match. Update installation docs with two explicit alternatives (registry and npm beta) only once package is available, with version/channel and Tailwind scanning. No public install command for nonexistent version.
- Verify semantic structure, keyboard/focus, reduced motion, narrow 320/390 and desktop 1280, clipboard, SEO/metadata/OG/favicon, docs links, bundle/page performance, contrast, absence of fake agent/network calls. Compare screenshots to approved design. Build candidate preview with the same registry item and package version. Obtain visual approval.

## 3 — Integrated verification

- Frozen pnpm install, pnpm check, registry:consumer (Base Nova and Radix Nova, aliases, compatibility URLs), benchmark/protocol, source/pack parity, clean independent npm install, strict types, SSR and hydration, keyboard/controlled/uncontrolled/provider, disabled steps, guard failures/retries/stale results, rapid navigation, reset, retained forms and app-owned validation. Run existing navigation/anatomy/guard/Next consumer matrix Chromium, Firefox, WebKit; retain evidence from exact SHA.
- Real iPhone Safari and Android, VoiceOver and NVDA are distinct manual gates. Automated tests do not replace them. Review dependency audit for integrated site and package (no forced upgrades). Review release notes and previous npm API compatibility; decide whether documented breaking changes require a different version. Validate CI on exact integration SHA; root build/tests not yet rerun in this stage.

## 4 — Release decision and rollout

- Owner approves reviewed exact candidate, tag/version, scope access, npm beta (not latest) and production. Check npm ownership/publishing policy via authenticated maintainer, never request raw token in chat. Prefer trusted publishing if configured, otherwise maintainer authorization. Pack from clean locked checkout; compare artifact integrity to tested candidate, publish only that artifact under beta after authorization. Verify registry metadata and clean install from public npm, canonical and legacy registry endpoints, production landing and docs. Keep latest 0.4.1 until separate promotion approved; verify dist-tags after publication.
- Save previous production deployment and previous tag. Rollback production/registry if required; npm versions immutable, move beta dist-tag or deprecate faulty version with approval rather than unpublish by default. Record release evidence, no synthetic engagement.

Status: stage 0 passed its scoped audit. Stage 1 verification in progress. Stages 2–4 pending; no publish or main merge. Keep PR #56 as design baseline and PR #50 as integration base.
