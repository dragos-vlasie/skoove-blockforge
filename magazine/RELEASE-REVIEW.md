# Skoove Magazine share site

This standalone Vercel app serves the published `/blog/` snapshot from `skoove-client/main`. Its matching Blox transfer includes separate public and draft graphs, scoped image files, and the Skoove 1.1.0 block manifest.

## Configuration

- Use a separate Vercel project with the build root set to `magazine/`. Run `npm ci` and `npm run build`.
- Set the content API, tenant, site, media origin, and server-side signing values from `.env.example`. Register the hosted render URL for the visual editor. Verify authorized draft preview and iframe access.
- Transfer the primary and responsive files before publication. Keep the originals and unpublished media private. Publish the reviewed graph and keep draft content in Blox.
- Serve the link without a Vercel sign-in prompt. Every route sends `X-Robots-Tag: noindex, nofollow`. The `robots.txt` file allows crawlers to read the public response headers.

The share site pins one published Blox snapshot by release ID, byte count and SHA-256. A Vercel build reads it from the private `skoove-share-snapshots` Blob store using the build's Vercel identity. The object path is `skoove-client/main/releases/<releaseId>.json.gz`. The original private R2 object remains available for recovery.

## Automatic releases from main

Vercel builds changes merged to `main` in `dragos-vlasie/skoove-blockforge`. Keep automatic domain assignment off for this project. A push to `main` starts [the release workflow](../.github/workflows/skoove-share-release.yml). It waits for the exact build and verifies that the homepage and 13 article routes return HTTP 200, render content and send `noindex`. Failure before assignment preserves the current public deployment. The workflow confirms the commit is still at the head of `main`, assigns the existing share alias and verifies those routes again on the public link. It retains the deployment ID and HTTP evidence for seven days.

Configure these connections for `blockforge-skoove-client` before enabling the workflow:

1. Connect the private Blob store to the production environment with Secure Backend Access. Set `SKOOVE_BUILD_SNAPSHOT_BLOB_ORIGIN` to the private HTTPS origin. Upload the reviewed snapshot at the exact manifest path.
2. Add a Vercel Trusted Sources rule for the GitHub Actions issuer. Match audience `https://vercel.com/prj_QNb03krURyCoursgQNy7QxEQXrqU/skoove-share-release`, repository ID `1375167082`, ref `refs/heads/main` and workflow ref `dragos-vlasie/skoove-blockforge/.github/workflows/skoove-share-release.yml@refs/heads/main`. Allow access to the production environment.
3. Create the GitHub Actions environment `skoove-share-production`. Allow deployments from the `main` branch only. Store the project-scoped Vercel API token as the environment secret `SKOOVE_VERCEL_RELEASE_TOKEN`. It identifies the deployment and switches the public alias. The staged route checks use the short-lived GitHub identity.

Review the GitHub Actions run if a route check fails. The alias lookup identifies which deployment serves the share URL.

## Local performance checks

From `magazine/`, build with the reviewed snapshot available and start the production server.

```sh
npm run build
npm run start -- -p 4200
```

In a second terminal in `magazine/`, run the local audits.

```sh
npm run audit:performance -- --out performance-results
```

The command runs the 13 routes in `performance-paths.json` five times per device in stock Lighthouse. Each run must score at least 95, with LCP below 2,000 ms and CLS at most 0.1. Use `--runs 1` for a quick local check and `--base` if the production server uses a different port. Run the workflow safeguards locally with `node --test scripts/share-release.test.mjs`.

## Verification

Test the hosted homepage, article, localized page, draft isolation, and sample media. Verify the indexing header on those public routes. Verify the Blox release, content counts, editor controls, and preview connection against the same deployment.

Track production checks separately. Reconcile WordPress edits made after the 10 December 2026 snapshot, review 28 approximate article CTA placements, and restore the teacher contact form. The production switch needs hosted route, locale, accessibility, and performance verification and approval through the Skoove production workflow.
