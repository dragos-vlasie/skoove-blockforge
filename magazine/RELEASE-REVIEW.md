# Skoove Magazine full preview

This standalone Vercel app serves the full `/blog/` route tree. Its matching Blox transfer includes separate public and draft graphs, media bytes and checksums, and the Skoove 1.1.0 block manifest. Use the full release package for content and media staging.

## Preview configuration

- Use a separate, access-protected Vercel project or preview environment for the imported magazine. Set the build root to `magazine/`, select Node 24, and run `npm ci` and `npm run build`.
- Point `BLOCKFORGE_CONTENT_API_URL` at the hosted Blox API. Set `CMS_TENANT_ID=skoove-magazine-preview` and `CMS_SITE_ID=main` for the isolated content workspace. Use server-managed preview and revalidation secrets. See `.env.example`.
- Publish the reviewed preview graph in the staging workspace. Keep drafts in the draft snapshot. Register the corresponding hosted render URL for the visual editor. Check authorization, preview token origin, and authenticated iframe access together.
- Set `BLOCKFORGE_MEDIA_ORIGIN` to the approved HTTPS media host. Transfer the reviewed primary and responsive files before publication. Keep the originals and unpublished media private.

## Launch gate

Verify the same hosted deployment, Blox publication ID, and media manifest for route and locale parity, editor save and publish, mobile and desktop interactions, media, SEO, accessibility, and the required Lighthouse runs. Review 28 approximate article CTA placements and restore the teacher contact form before the production switch. Reconcile WordPress edits made after the 10 December 2026 snapshot and account for unpublished WordPress work separately.

The `www.skoove.com` application owns the public route. Its current WordPress rewrite drops `/blog`; this client expects `/blog`. The production routing change must preserve that prefix, route magazine assets to their own origin, preserve sitemap and legacy URL behavior, and provide a rollback to WordPress. Use the Skoove review and production approval process.
