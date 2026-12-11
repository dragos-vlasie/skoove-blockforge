# Skoove Magazine popup preview

The candidate contains the standalone Skoove Magazine client and its matching Blox SDK and preview packages. The extension manifest is version 1.1.0. It adds Mobile trial popup and Desktop exit popup to the editor section picker. Each placement starts from a draft page or post.

## Current release

GitHub records Skoove Blox production at commit `3b4c656821c1df338e277326e4ebae5072df2143` in `dragos-vlasie/skoove-blockforge`.

- [Current Blox deployment](https://blockforge-skoove-8by7pwnw4-dragos-vlasies-projects.vercel.app)
- [Public WordPress blog](https://www.skoove.com/blog/)

The public blog routes through the separate Learnfield Skoove app. Its current proxy strips the `/blog` prefix before forwarding to the WordPress origin. The candidate owns `/blog/` routes at its own origin. Any future cutover needs a reviewed path-preserving routing change and a rollback route.

## Stage a hosted preview

1. Ask the repository maintainer to stage this directory on a reviewed branch at `magazine/`.
2. Build from `magazine/` on an isolated Vercel preview. Use the checked-in lockfile, Node 24, `npm ci`, and `npm run build`.
3. Configure the hosted Blox tenant, site, content API, preview signing, revalidation, and media origin from `.env.example`. Set server keys through hosting. Register this exact extension manifest in the hosted workspace after the runtime is available.
4. Stage reviewed image assets and content for the selected preview pages. Imported routes refer to the optimized local upload paths. Configure matching hosted asset delivery before reviewing the migrated magazine.
5. Add both popup types to a preview-only article. Save it, reopen it in Layers, and publish it to the preview workspace. Check visitor behavior, dismissal, and the published release. Keep the sample draft in QA.
6. Run the required hosted performance checks on `performance-paths.json` and the selected popup article. Retain the prior hosting and Blox content releases for rollback.

Hosted workspace configuration, GitHub writes, Vercel deployment, and any production routing change require separate approval under the repository rules. The 28 approximate inline banner placements and unavailable teacher form remain open for a full magazine cutover.
