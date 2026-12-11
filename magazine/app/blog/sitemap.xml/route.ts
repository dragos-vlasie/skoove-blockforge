export const dynamic = "force-static";

export function GET() {
  return new Response(null, { status: 301, headers: { location: "/sitemap.xml" } });
}
