# Cloudflare migration

Base: `2b27f210259d90dbea168de53095e8d107019f45` (PR #60). This independently migrates hosting, not the Stepper engine or editorial design.

## Architecture

- Production target: `https://stepper.francozeta.com`, a separate assets-only Worker named `stepper`. Do not attach the custom domain until preview review and owner approval.
- Review target: isolated assets-only `stepper-preview` Worker. Build from the review branch only, no production deployment; noindex header on all preview assets, with no production sitemap discovery in robots.txt. The preview installer and docs actions target preview artifacts, not the not-yet-bound production host. Access may be configured separately.
- No Next server on Cloudflare: the static export includes HTML, RSC navigation payloads, client code, docs, a pre-generated Fumadocs search index, Markdown, RSS, sitemap and registry artifacts. Download the docs index only for search. Preserve native Next server mode and old Vercel URLs while migrating.
- Direct registry installs and the legacy /r aliases resolve to the same JSON bytes. Old docs and extensionless Markdown paths redirect to the corresponding static pages/files. Existing root user-agent/Accept content negotiation is retained on the old server; before switching the canonical domain publicly, optionally add a scoped Cloudflare URL rewrite for shadcn root requests, or use the explicit /stepper.json URL.
- Canonical metadata uses the new host for static builds; public npm manifest, README and registry homepage metadata remain on the old origin until the production cutover is verified. Do not advertise the npm beta or retire the old Vercel origin prematurely.
- No runtime Next.js service, server secrets, database or Worker bindings required. Static hosting reduces exposure to server-only advisories; review build and browser dependencies separately before release.

## Commands

Use pinned pnpm with a frozen lock and Cloudflare CLI.

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm build:cloudflare --preview
npx --yes cf@1.2.0 deploy ./out --mode preview --dry-run
# authenticated, isolated review only
npx --yes cf@1.2.0 deploy ./out --mode preview
```

Production (after review and explicit approval): build without `--preview`, deploy with `--mode production`, bind only the new custom domain to `stepper`, verify TLS, HTML canonicals, search, sitemap, registry bytes, legacy paths and a real install; record rollback version before moving npm beta. Existing production hosting remains intact.

Compare at mobile and desktop against PR #60: hero and manual example, docs search keyboard and selection, navigation, download/install command, and noindex separation. The browser interaction and accessibility gates remain mandatory.
