import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { parseContentGraph, resolvePublishedRoute } from "@blox-cms/sdk";
import type { PublishedPageProps } from "@blox-cms/sdk/next";
import manifest from "../content/published-manifest.json";

type SitemapRecord = { path: string; sitemapIndex: "page" | "post"; updatedAt?: string };
type ShareSnapshot = { graph: ReturnType<typeof parseContentGraph>; sitemap: SitemapRecord[] };
let localSnapshot: Promise<ShareSnapshot> | undefined;

export function getShareSnapshot() {
  localSnapshot ??= readFile(join(process.cwd(), "content", "published.json.gz")).then(bytes => {
    const snapshot = JSON.parse(gunzipSync(bytes).toString("utf8"));
    if (snapshot.releaseId !== manifest.releaseId) throw new Error("The packaged Skoove snapshot does not match the reviewed release.");
    const graph = parseContentGraph(snapshot.graph, "Verified Skoove published release");
    // Omit the imported WordPress trial campaign from this share release in every locale.
    for (const document of [...graph.pages, ...graph.entries]) {
      document.blocks = document.blocks.filter(block => {
        if (block.type !== "CUSTOM:SKOOVE_BOTTOM_BANNER") return true;
        const href = block.content?.buttonHref;
        return typeof href !== "string"
          || URL.parse(href, graph.site.siteUrl)?.searchParams.get("coupon") !== "7d-blog-npd";
      });
    }
    return { graph, sitemap: snapshot.sitemap };
  });
  return localSnapshot;
}

export async function getShareSitemap(type?: SitemapRecord["sitemapIndex"]) {
  const { graph, sitemap } = await getShareSnapshot();
  return sitemap.filter(record => !type || type === record.sitemapIndex).map(record => ({
    url: new URL(record.path, graph.site.siteUrl).href,
    ...(record.updatedAt ? { lastModified: new Date(record.updatedAt) } : {}),
  }));
}

const normalize = (path: string) => {
  const trimmed = path.replace(/^\/+|\/+$/g, "");
  if (!trimmed) return "/";
  return `/${trimmed.split("/").map(segment => {
    if (!/[%]|[^\u0021-\u007e]/u.test(segment)) return segment;
    let decoded = segment;
    try { decoded = decodeURIComponent(segment); } catch { /* Treat an unescaped percent as literal text. */ }
    return encodeURIComponent(decoded).replace(/%[A-F0-9]{2}/g, escape => escape.toLowerCase());
  }).join("/")}/`;
};

export async function loadShareRoute(params: PublishedPageProps["params"]) {
  const { graph } = await getShareSnapshot();
  const path = normalize((await params).slug?.join("/") || "/");
  const rule = graph.redirects.find(candidate => normalize(candidate.from) === path);
  if (rule) return { route: null, redirect: { url: rule.to, status: rule.status === 301 ? 308 : 307 } };
  const route = resolvePublishedRoute(graph, path);
  return route ? { route, redirect: null } : null;
}
