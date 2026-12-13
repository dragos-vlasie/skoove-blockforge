import AppInstall, { type AppInstallContent } from "./AppInstall";
import { ResponsiveImage } from "@blox-cms/sdk/image";
import { magazineLanguages, magazineMenu, type LanguageAlternate, type MagazineGraph, type MenuItem, type ObservedLanguages } from "./menus";

type HeaderContent = AppInstallContent & {
  locale: string;
  home: string;
  logo: string;
  menuTitle: string;
  startLabel: string;
  startHref: string;
  premiumLabel: string;
  premiumHref: string;
  socialLabel?: string;
  socialIcons?: { href: string; src: string; alt: string; width: number; height: number }[];
  observedLanguages?: ObservedLanguages;
};

function DrawerLinks({ items }: { items: MenuItem[] }) {
  return <ul className="m-0 list-none p-0">{items.map((item) => <li key={item.id}>
    {item.children?.length ? <details className="border-b border-white/15">
      <summary className="cursor-pointer py-2">{item.label}</summary>
      <div className="pl-4"><DrawerLinks items={item.children} /></div>
    </details> : item.href === "#" ? <p className="my-2 font-bold">{item.label}</p>
      : <a className="block py-2 text-inherit no-underline hover:underline" href={item.href}>{item.label}</a>}
  </li>)}</ul>;
}

export default function SkooveHeader({ content, graph, path, alternates = [] }: { content: HeaderContent; graph: MagazineGraph; path?: string; alternates?: LanguageAlternate[] }) {
  const drawer = magazineMenu(graph, "drawer", content.locale);
  const navigation = magazineMenu(graph, "topics", content.locale);
  const languages = magazineLanguages(graph, content.locale, path, alternates, content.observedLanguages);
  return <header className="relative z-20 bg-[#00524f] text-white">
    <AppInstall content={content} />
    <div className={`mx-auto grid min-h-[75px] max-w-[77.5rem] grid-cols-[1fr_auto_1fr] items-center gap-2 px-2 min-[1280px]:px-0 ${content.locale === "es" ? "min-[905px]:min-h-16" : "min-[905px]:min-h-[77px]"}`}>
      <details className="relative justify-self-start">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 text-sm font-bold [&::-webkit-details-marker]:hidden">
          <span aria-hidden="true" className="flex w-[29px] flex-col gap-[10px]"><span className="h-0.5 rounded bg-current" /><span className="h-0.5 rounded bg-current" /><span className="h-0.5 rounded bg-current" /></span>
          <span data-cms-field="menuTitle" className="hidden sm:inline">{content.menuTitle}</span><span className="sr-only sm:hidden">{content.menuTitle}</span>
        </summary>
        <nav className="absolute -left-2 top-full z-30 max-h-[75dvh] w-[min(22rem,90vw)] overflow-auto bg-[#00524f] px-5 py-3 shadow-xl" aria-label={content.menuTitle}>
          <DrawerLinks items={drawer} />
          <ul className="m-0 list-none p-0">{languages.map((language) => <li key={language.label}><a className="block py-2 text-inherit no-underline hover:underline" href={language.href}>{language.label}</a></li>)}</ul>
          {content.socialIcons?.length ? <div className="mt-4"><p data-cms-field="socialLabel">{content.socialLabel}</p><div className="flex items-center gap-3">{content.socialIcons.map((icon, index) => <a href={icon.href} key={index}><ResponsiveImage data-cms-field={`socialIcons.${index}.src`} src={icon.src} alt={icon.alt} width={icon.width} height={icon.height} sizes={`${icon.width}px`} loading="lazy" className="h-7 w-auto" /></a>)}</div></div> : null}
        </nav>
      </details>
      <a href={content.home} className="block min-[905px]:-translate-y-2"><ResponsiveImage data-cms-field="logo" src={content.logo} alt="Skoove" width={180} height={54} sizes="(min-width: 640px) 160px, 128px" className="h-auto w-32 sm:w-40" /></a>
      <div className="flex flex-wrap justify-end gap-3 text-xs font-bold sm:text-sm min-[905px]:-translate-y-1">
        <a data-cms-field="startLabel" className="hidden border-2 border-white px-3.5 py-1.5 text-white no-underline hover:bg-white hover:text-[#00524f] min-[769px]:inline-flex" href={content.startHref}>{content.startLabel}</a>
        <a data-cms-field="premiumLabel" className="hidden border-2 border-[#e27b4b] bg-[#e27b4b] px-3.5 py-1.5 text-white no-underline hover:border-[#eaae68] hover:bg-[#eaae68] min-[769px]:inline-flex" href={content.premiumHref}>{content.premiumLabel}</a>
      </div>
    </div>
    {navigation.length > 0 && <nav aria-label={navigation[0].label} className="mx-auto hidden max-w-[77.5rem] border-t border-[#2ec39f]/80 min-[905px]:block">
      <ul className="m-0 flex min-h-[70px] list-none items-start justify-center gap-11 p-0 text-[0.875rem] font-normal">
        {navigation.map((item) => <li key={item.id} className="group relative py-4">
          <a className="text-[#2ec39f] no-underline hover:text-white focus-visible:text-white" href={item.href}>{item.label}</a>
          {item.children?.length ? <ul className="absolute left-0 top-full hidden w-64 list-none bg-[#1e4b49] p-3 shadow-xl group-focus-within:block group-hover:block">
            {item.children.map((child) => <li key={child.id}><a className="block px-3 py-2 text-white no-underline hover:bg-white/10" href={child.href}>{child.label}</a></li>)}
          </ul> : null}
        </li>)}
      </ul>
    </nav>}
  </header>;
}
