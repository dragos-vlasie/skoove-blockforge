import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { prepareComparisonMarkers } from "./skoove/comparisonMarkers";
import { restoreImportedFaqs, parseContentGraph, resolvePublishedRoute } from "@blox-cms/sdk";
import type { PublishedPageProps } from "@blox-cms/sdk/next";
import manifest from "../content/published-manifest.json";

type SitemapRecord = { path: string; sitemapIndex: "page" | "post"; updatedAt?: string };
type ShareSnapshot = { graph: ReturnType<typeof parseContentGraph>; sitemap: SitemapRecord[] };
type ArticleBlock = ShareSnapshot["graph"]["pages"][number]["blocks"][number];
let localSnapshot: Promise<ShareSnapshot> | undefined;

function readEditorialCredit(block: ArticleBlock) {
  if (block.type !== "TEXT" || block.content.title || block.content.sourceAnchors?.length) return;
  const nodes = block.content.nodes;
  if (nodes?.type !== "doc" || !Array.isArray(nodes.content)) return;

  const lines: string[] = [];
  for (const paragraph of nodes.content) {
    if (paragraph?.type !== "paragraph" || !Array.isArray(paragraph.content)) return;
    let text = "";
    for (const child of paragraph.content) {
      if (child?.type !== "text" || typeof child.text !== "string" || child.marks?.length) return;
      text += child.text;
    }
    lines.push(...text.split(/\r?\n/).map(line => line.trim()).filter(Boolean));
  }
  if (lines.length && lines.every(line => /^(?:Edited and fact-checked|Published) by\s/i.test(line))) {
    return lines.join("\n");
  }
}

function restoreEditorialCredits(blocks: ArticleBlock[]) {
  for (const [index, author] of blocks.entries()) {
    if (author.type !== "CUSTOM:SKOOVE_ARTICLE_AUTHOR" || author.content.credit) continue;

    // The WordPress import split some editorial callouts into adjacent plain-text blocks.
    const credits: string[] = [];
    for (const candidate of blocks.slice(index + 1)) {
      const credit = readEditorialCredit(candidate);
      if (!credit) break;
      credits.push(credit);
    }
    if (credits.length) {
      author.content.credit = credits.join("\n");
      blocks.splice(index + 1, credits.length);
    }
  }
}

export function getShareSnapshot() {
  localSnapshot ??= readFile(join(process.cwd(), "content", "published.json.gz")).then(bytes => {
    const snapshot = JSON.parse(gunzipSync(bytes).toString("utf8"));
    if (snapshot.releaseId !== manifest.releaseId) throw new Error("The packaged Skoove snapshot does not match the reviewed release.");
    const graph = parseContentGraph(snapshot.graph, "Verified Skoove published release");
    // Render the verified journey campaign. Older trial imports have no confirmed layout or placement.
    for (const document of [...graph.pages, ...graph.entries]) {
      document.blocks = document.blocks.filter(block => {
        if (block.type !== "CUSTOM:SKOOVE_BOTTOM_BANNER" || block.content.style === "musical-journey") return true;
        const href = block.content?.buttonHref;
        return typeof href !== "string"
          || URL.parse(href, graph.site.siteUrl)?.searchParams.get("coupon") !== "7d-blog-npd";
      });
      restoreImportedFaqs(document.blocks);
      prepareComparisonMarkers(document.blocks);
      restoreEditorialCredits(document.blocks);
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
