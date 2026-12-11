import { verifyPreviewToken } from "@blox-cms/sdk/next";
import { Preview } from "../../src/Preview";
export const metadata = { title: "Blox live preview", robots: { index: false, follow: false } };
export default async function PreviewPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const claims = verifyPreviewToken(token, process.env.BLOCKFORGE_PREVIEW_SECRET || "");
  if (!claims || claims.tenantId !== process.env.CMS_TENANT_ID || claims.siteId !== process.env.CMS_SITE_ID) {
    return <main className="grid min-h-screen place-items-center px-6 text-center"><h1 className="text-2xl font-bold">This preview link is invalid or has expired.</h1></main>;
  }
  return <Preview parentOrigin={claims.parentOrigin} />;
}
