# Editorial landing pilot

A standalone Next.js preview in the Stepper repository. It does not replace the main site, the public registry, or the V2 release candidate.

## Run

```sh
cd research/editorial-pilot
npm ci
npm run dev
npm run build -- --webpack
```

Use the Node version required by the installed Next.js version. The build produces a static export of the pilot. When deploying a preview, use this directory as the root; do not change the linked site's production root.

## Design decisions

- Keep “Stepper is”, Monolith and both original hero links. The hero and package boundary are not part of this refinement.
- Introduce each example before showing it, following [Outtrue](https://jakub.kr/outtrue). Keep the copy and its example on the hero's reading measure. Use one family of frames and reuse the Base Nova Button and Code Block. Run Outtrue's base rules on the edited React files with `app/ui` as the primitives folder and `app/ui` → `app` as the import layers. Run the tool outside the pilot's dependency graph.
- Start with Alice's MET-024 report and reuse the replay graphic. The default view shows a Stepper rail. Meter and Hidden change the presentation while the same V2 Stepper instance retains the active stage and pending navigation. The report owns the impact text and simulated replay check. The draft and review panels share their intrinsic height and the actions stay in one row.
- The [three-scene snapshot](https://github.com/francozeta/stepper/tree/design/editorial-three-demos/research/editorial-pilot) preserves separate exercises for direct editing, interrupted validation, and simulated agent handoff. The report case brings the first two into one session. Keep the handoff in the snapshot for review.
- Keep one pnpm command for the public registry and a separate, inspectable production prompt. The public command adds one Stepper source file; the live demo uses a separate, pinned V2 tarball. The tarball is a private npm fixture bundled by the existing pilot, not a public installation option or a package release.

## Review

Compare the landing with the snapshot at the same desktop and narrow mobile sizes. Start the replay check, return to the draft while it runs and keep editing after it finishes. Return through Check to Review, edit the impact from Review, and verify the value there. Change progress views while a check runs and while editing. Reset during a pending check and verify it does not advance the reset demo. Exercise the keyboard, reduced motion, long impact text, and the source, install command and production prompt copy controls.
