import { magazineSitemap } from "../../../src/skoove/sitemaps";

export const dynamic = "force-static";
export const revalidate = false;
export const GET = () => magazineSitemap("page");
