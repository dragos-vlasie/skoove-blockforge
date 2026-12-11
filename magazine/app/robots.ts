import { createBloxSite } from "@blox-cms/sdk/next";

const site = createBloxSite();

export const revalidate = false;

export default async function robots() {
  const config = await site.robots();
  return { ...config, sitemap: typeof config.sitemap === "string" ? config.sitemap.replace(/\/sitemap\.xml$/, "/sitemaps.xml") : config.sitemap };
}
