export type MenuItem = { id: string; label: string; href: string; children?: MenuItem[] };
export type MagazineGraph = { navigation: Array<{ id: string; locale?: string; items: MenuItem[] }> };
export type ObservedLanguages = Record<string, Array<{ locale: string; href: string; label: string }>>;
export type LanguageAlternate = { locale: string; path: string };

export const magazineMenuId = (kind: string, locale: string) => `skoove-nav-${kind}-${locale.toLowerCase()}`;

export function magazineMenu(graph: MagazineGraph, kind: string, locale: string) {
  return (graph.navigation.find((menu) => menu.id === magazineMenuId(kind, locale))
    ?? graph.navigation.find((menu) => menu.id === `skoove-${kind}-${locale.toLowerCase()}`))?.items ?? [];
}

export function magazineLanguages(graph: MagazineGraph, locale: string, path: string | undefined, alternates: LanguageAlternate[], observedLanguages?: ObservedLanguages) {
  const observed = path && observedLanguages?.[path.replace(/%[\da-f]{2}/gi, (escape) => escape.toLowerCase())];
  if (observed) return observed;
  const destinations = new Map(alternates.map((item) => [item.locale.toLowerCase(), item.path]));
  return magazineMenu(graph, "languages", locale).flatMap((item) => {
    const localeCode = item.href.match(/^\/blog\/([^/]+)\/$/)?.[1] || "en";
    const destination = destinations.get(localeCode);
    if (destinations.size <= 1) return [item];
    return destination ? [{ ...item, href: destination }] : [];
  });
}
