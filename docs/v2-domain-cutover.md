# V2 homepage and domain

Proposed permanent public origin: https://stepper.francozeta.com.

The design branch is based on release/v2 and changes only the homepage and discoverability surfaces. Existing documentation, registry endpoints, installed core and dependencies remain intact. Do not merge or publish without owner approval.

## Before production cutover

- Attach the new domain to the existing Vercel project, verify ownership and DNS using the project-specific recommended record, and verify TLS. Do not change the portfolio apex or remove the old Vercel domain.
- Set NEXT_PUBLIC_STEPPER_SITE_URL to https://stepper.francozeta.com in the production build only after the domain is ready. The existing origin is the fallback for previews and existing installations.
- Update registry generator homepage and its generated manifest, install documentation, README and other hardcoded public origin references as a coordinated release change. Keep old install and namespace URLs working; avoid a blanket redirect until CLI behavior has been tested.
- Verify HTML without JS, canonical on home and each docs page, sitemap, robots, llms.txt, preview noindex and real registry installations from both origins. Check HTTPS, redirects, old docs paths and RSS. Keep protected previews out of search.
- Review desktop/mobile screenshots and keyboard interaction. Run pnpm check and the isolated registry consumer before merging.

No domain activation or public V2 publication is authorized by this design branch alone.
