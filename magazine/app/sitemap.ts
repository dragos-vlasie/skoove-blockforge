import { getShareSitemap } from "../src/published-share";
export const revalidate = false;
export default function sitemap() { return getShareSitemap(); }
