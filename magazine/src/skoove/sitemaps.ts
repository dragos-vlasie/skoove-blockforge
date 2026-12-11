import { createBloxSite } from "@blox-cms/sdk/next";

const site = createBloxSite();
const namespace = "http://www.sitemaps.org/schemas/sitemap/0.9";
const xml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const response = (body: string) => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}`, { headers: { "content-type": "application/xml; charset=utf-8" } });
const lastmod = (value?: Date | string) => value ? `<lastmod>${new Date(value).toISOString()}</lastmod>` : "";

async function entries(type: "post" | "page") {
  const records = await site.sitemap(type);
  if (type !== "post") return records;
  const graph = await site.getOptionalRouteIndex();
  if (!graph) return records;
  const homes = new Set(graph.pages.flatMap((page) => page.slug === "/" && page.status === "published" && page.path
    ? [new URL(page.path, graph.site.siteUrl).href]
    : []));
  return records.map((record) => homes.has(record.url) ? { ...record, lastModified: undefined } : record);
}

export async function magazineSitemap(type: "post" | "page") {
  return response(`<urlset xmlns="${namespace}">${(await entries(type)).map(({ url, lastModified }) => `<url><loc>${xml(url)}</loc>${lastmod(lastModified)}</url>`).join("")}</urlset>`);
}

export async function magazineSitemapIndex() {
  const graph = await site.getOptionalRouteIndex();
  if (!graph) return new Response(null, { status: 404 });
  const root = graph.site.siteUrl.replace(/\/+$/, "");
  const groups = await Promise.all((["post", "page"] as const).map(async (type) => {
    const records = await entries(type);
    const dates = records.flatMap(({ lastModified }) => lastModified ? [new Date(lastModified).toISOString()] : []).sort();
    return `<sitemap><loc>${xml(root)}/${type}-sitemap1.xml</loc>${lastmod(dates.at(-1))}</sitemap>`;
  }));
  return response(`<sitemapindex xmlns="${namespace}">${groups.join("")}</sitemapindex>`);
}
