import type { PublishedPageProps } from "@blox-cms/sdk/next";
import { loadShareRoute } from "../../src/published-share";
import { renderRoute, publicRuntimeFingerprint } from "../../.blox/runtime";

export const dynamic = "force-static";
export const revalidate = false;
export const dynamicParams = true;
export function generateStaticParams() { return [{ slug: [] as string[] }]; }

export async function GET(_request: Request, { params }: PublishedPageProps) {
  const result = await loadShareRoute(params);
  if (result?.redirect) return new Response(null, { status: result.redirect.status, headers: { location: result.redirect.url } });
  const route = result?.route;
  if (!route) return new Response(
    '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found</title><h1>Page not found</h1><a href="/">Return home</a></html>',
    { status: 404, headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" } },
  );
  return new Response(renderRoute(route), {
    headers: { "content-type": "text/html; charset=utf-8", "x-blox-runtime": publicRuntimeFingerprint },
  });
}
