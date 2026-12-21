# Stepper launch integration

Base: `db9b110` (PR #59), including the frozen editorial landing from PR #58 and the V2 release candidate from PR #50. Incorporates the independent npm readiness commits from PR #57. No changes to the canonical navigation implementation, registry files, dependency lock, or approved hero and demo composition.

## Product contract

Stepper is a composable, interruption-aware navigation primitive for React, not a progress bar or a workflow platform. Navigation can be invisible; visible progress is an optional composition. The application owns validation, routing, form state, persistence, payment and authorization. Stepper owns current/available steps, navigation intent and obsolete guard-result handling. Do not promise cancellation of external side effects.

Ship one product from one source:
- Registry: a direct shadcn install URL copies only `stepper.tsx`; maintain namespace and legacy URL compatibility.
- npm: an ESM beta with the existing root/styled API and optional React-only runtime headless entry. No demo, website, SDK, or duplicate engine inside the artifact. Styled consumers need Tailwind content scanning. Do not advertise the beta install until verified on public npm.
- Documentation: use the same direct registry URL in landing, README, HTML docs and Markdown. Keep example workflows in docs, not dependencies.
- Discovery: static canonicals for home/docs/checkout, sitemap derived from the docs source, robots sitemap discovery, research drafts excluded from indexing via existing noindex metadata and the missing checkout rule. Keep the current canonical origin until an owned custom domain is approved. No artificial last-modified dates, no separate bot rendering and no promise of search ranking.

## Release priority

1. Verify the combined artifact, generated registry, Next and plain React consumers. Run a real Vite consumer and check Tailwind CSS; close relevant security findings.
2. Review the approved editorial baseline against the new preview, including mobile and manual assistive technology.
3. Confirm npm ownership and approve this exact version and rollout. Publish the tested beta artifact to the beta dist-tag; keep the existing latest 0.4.1 until a separate compatibility review and promotion. Verify the public install and only then expose the npm beta command in docs.
4. Deploy the reviewed site/registry, verify URLs, sitemap and canonical HTML, and retain rollback references.

Later: investigate additional adapters or orchestration only when onboarding/checkout adoption demonstrates a need. No native agent SDK, form engine, payment abstraction, server or second state machine in this launch.

The private MDS bridge is unavailable in this checkout; use checked-in contracts.
