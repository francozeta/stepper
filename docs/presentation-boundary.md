# Research 008 — Presentation boundary

Base: `820732505d00aebe1b366214561b1740a3451001` (PR #48). Branch: `research/presentation-boundary`. Scope: root state extraction, experimental provider, consumer examples, parity tests; not package publishing or a visual redesign of the approved default.

## Question

Does a numbered rail belong to the navigation primitive? Explicit step IDs, order, eligibility, selected value, request invalidation and navigation actions are useful independently of markup. Numbers, indicator shape, connectors, status text, progress meters and layout are presentation. Panel semantics, native keyboard behavior and accessibility cannot simply be removed; ownership needs to be explicit.

The existing explicit steps API already allows custom controls without a rendered list, but the Stepper root always mounts a styled DOM node and inherited animated property. The candidate shares the exact existing root state through one internal hook and introduces an experimental DOM-free StepperProvider requiring explicit steps. It does not register or animate a progress cursor. No new runtime dependency, second navigation engine, or workflow state machine. The standard Stepper component keeps its current appearance and contract. The new provider is not a replacement wrapper for the stock animated rail; use Stepper for that composition. Existing visual parts are still styled, and importing this provider alone is not yet a separate headless package entrypoint or a measured bundle reduction.

The lab at /drafts/anatomy demonstrates three independent workspace flows: current-task-only text, a native position meter, and a semantic outline. They share the same provider and navigation controls, no invisible StepperList. Field values and confirmation belong to the app. Accessible labels and focus policy are consumer-owned. StepperContent accepts an explicit aria-label without a generated dangling trigger reference. Existing aria-labelledby overrides remain supported.

References: [Base UI Tabs](https://base-ui.com/react/components/tabs), [shadcn Questionnaire](https://ui.shadcn.com/docs/changelog/2026-08-questionnaire), [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines). The goal is independent composition, not emulating tabs or questionnaires.

## Acceptance

- Existing default behavior, guards and registry mirrors remain identical except for the explicit panel label correction.
- Provider has no root DOM, numbered indicators, hidden list or cursor; explicit typed steps, disabled skip, nested isolation and async latest intent work.
- Lab examples work independently, retain draft, reject invalid input, allow Back/Continue and human confirmation, and use meaningful accessible labels.
- Verify production browser and SSR/client smoke, existing full CI, narrow/wide layouts and owner preview. No claim of universal headless accessibility or speed until tested.
- Keep provider experimental until independent consumer evidence shows the extra API is justified. Evaluate npm tree shaking separately; do not publish or merge yet.

Private MDS bridge unavailable; checked-in DESIGN.md is the review baseline. This route is intentionally noindex.
