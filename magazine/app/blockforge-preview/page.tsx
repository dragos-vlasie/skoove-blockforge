import { getShareSnapshot } from "../../src/published-share";
import { verifyPreviewToken } from "@blox-cms/sdk/next";
import { Preview } from "../../src/Preview";
export const metadata = { title: "Blox live preview", robots: { index: false, follow: false } };
export default async function PreviewPage({ searchParams }: { searchParams: Promise<{ token?: string; section?: string }> }) {
  const { token, section } = await searchParams;
  const claims = verifyPreviewToken(token, process.env.BLOCKFORGE_PREVIEW_SECRET || "");
  if (!claims || claims.tenantId !== process.env.CMS_TENANT_ID || claims.siteId !== process.env.CMS_SITE_ID) {
    return <main className="grid min-h-screen place-items-center px-6 text-center"><h1 className="text-2xl font-bold">This preview link is invalid or has expired.</h1></main>;
  }
  if (section !== "1") return <Preview parentOrigin={claims.parentOrigin} />;
  const { graph } = await getShareSnapshot();
  const examples: Record<string, Record<string, unknown>> = {};
  const banners = new Set(["CUSTOM:SKOOVE_TOP_BANNER", "CUSTOM:SKOOVE_ARTICLE_BANNER"]);
  for (const document of [...graph.entries, ...graph.pages]) {
    if (document.status !== "published" || document.locale !== graph.site.defaultLocale) continue;
    for (const block of document.blocks) {
      if (banners.has(block.type) && block.content.title && block.content.buttonLabel) {
        examples[block.type] ??= block.content;
      }
    }
    if (Object.keys(examples).length === banners.size) break;
  }
  return <Preview parentOrigin={claims.parentOrigin} examples={examples} />;
}
