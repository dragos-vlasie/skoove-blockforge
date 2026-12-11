# Skoove Magazine share site

This standalone Vercel app serves the published `/blog/` snapshot from `skoove-client/main`. Its matching Blox transfer includes separate public and draft graphs, scoped image files, and the Skoove 1.1.0 block manifest.

## Configuration

- Use a separate Vercel project with the build root set to `magazine/`. Run `npm ci` and `npm run build`.
- Set the content API, tenant, site, media origin, and server-side signing values from `.env.example`. Register the hosted render URL for the visual editor. Verify authorized draft preview and iframe access.
- Transfer the primary and responsive files before publication. Keep the originals and unpublished media private. Publish the reviewed graph and keep draft content in Blox.
- Serve the link without a Vercel sign-in prompt. Every route sends `X-Robots-Tag: noindex, nofollow`. The `robots.txt` file allows crawlers to read the public response headers.

The share site pins one published Blox release because the public Blox page API returned HTTP 503. The build downloads that release from private R2 and checks the recorded SHA-256. Editors continue to work in Blox and use its signed preview. Changes to the shared site require a new snapshot build until live delivery is restored.

## Verification

Test the hosted homepage, article, localized page, draft isolation, and sample media. Verify the indexing header on those public routes. Verify the Blox release, content counts, editor controls, and preview connection against the same deployment.

Track production checks separately. Reconcile WordPress edits made after the 10 December 2026 snapshot, review 28 approximate article CTA placements, and restore the teacher contact form. The production switch needs hosted route, locale, accessibility, and performance verification and approval through the Skoove production workflow.
