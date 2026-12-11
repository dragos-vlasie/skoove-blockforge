import "../src/styles.css";
import { getContentLocale, getLocaleDirection } from "@blox-cms/sdk";
import { site } from "../src/blox";
export const metadata = { title: "Blox website" };
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const graph = await site.getOptionalContent("/");
  const locale = graph ? getContentLocale(undefined, graph.site) : "en";
  return <html lang={locale} dir={graph ? getLocaleDirection(graph.site, locale) : "ltr"}><body>{children}</body></html>;
}
