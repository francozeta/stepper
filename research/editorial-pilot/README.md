# Editorial landing pilot

A standalone Next.js preview in the Stepper repository. It does not replace the main site, the public registry, or the V2 release candidate.

## Run

```sh
cd research/editorial-pilot
npm ci
npm run dev
npm run build
```

Use the Node version required by the installed Next.js version. The build produces a static export of the pilot. When deploying a preview, use this directory as the root; do not change the linked site's production root.

## Design decisions

- Keep “Stepper is”, Monolith and both original hero links. The hero and package boundary are not part of this refinement.
- Follow [Outtrue’s](https://jakub.kr/outtrue) editorial pattern: give the reader a reason to inspect a block before showing it. The Notes demo proves that a pending action can be interrupted without losing the draft; the excerpt then shows the two navigation paths that make that possible. Stack each paragraph with its example at the same measure, on desktop and mobile. Do not add section subtitles or copy Outtrue’s visual identity.
- Use one family of frames, focus and spacing tokens. Keep the Base Nova Code Block and its native copy controls; no extra UI or linting dependency. This borrows rules about token use, primitive reuse and import direction from [Outtrue](https://jakub.kr/outtrue), not its visual identity.
- Keep one pnpm command for the public registry and a separate, inspectable production prompt. The public command adds one Stepper source file; the live demo uses a separate, pinned V2 tarball. The tarball is a private npm fixture bundled by the existing pilot, not a public installation option or a package release.

## Review

Open the preview at desktop and narrow mobile sizes. Check that each paragraph comes before its associated demo, excerpt or install block in both visual and reading order. Exercise the draft, pending Continue, direct Review and Back/Edit paths; the draft should survive. In the install section, open the production prompt by keyboard. Copy the pnpm command and the prompt separately and confirm both match the rendered text. Check the footer links and focus with reduced motion. Browser emulation does not substitute for a physical device or screen reader.
