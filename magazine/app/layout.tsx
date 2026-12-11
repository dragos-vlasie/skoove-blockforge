import "../src/styles.css";
import { getContentLocale, getLocaleDirection } from "@blox-cms/sdk";
import { getShareSnapshot } from "../src/published-share";
export const metadata = { title: "Blox website" };
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { graph } = await getShareSnapshot();
  const locale = getContentLocale(undefined, graph.site);
  return <html lang={locale} dir={getLocaleDirection(graph.site, locale)}><body>{children}</body></html>;
}
