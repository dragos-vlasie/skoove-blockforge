import { ResponsiveImage } from "@blox-cms/sdk/image";
import { magazineLanguages, magazineMenu, type LanguageAlternate, type MagazineGraph, type ObservedLanguages } from "./menus";

type LinkedImage = { href?: string; src: string; alt: string; width: number; height: number };
type FooterContent = {
  locale: string; logo: string; home?: string; tagline: string; copyright: string;
  storeBadges?: LinkedImage[]; socialIcons?: LinkedImage[]; regionImage?: LinkedImage; regionLogo?: string; regionLogoAlt?: string; regionText?: string;
  observedLanguages?: ObservedLanguages;
};

export default function SkooveFooter({ content, graph, path, alternates = [] }: {
  content: FooterContent; graph: MagazineGraph; path?: string; alternates?: LanguageAlternate[];
}) {
  const groups = magazineMenu(graph, "footer", content.locale);
  const languages = magazineLanguages(graph, content.locale, path, alternates, content.observedLanguages);
  const regionLogo = content.regionLogo ?? content.regionImage?.src;
  return <footer className="bg-[#00524f] px-5 pb-8 pt-12 text-white">
    <div className="mx-auto max-w-[77rem]">
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div><a href={content.home || "https://www.skoove.com/"}><ResponsiveImage data-cms-field="logo" src={content.logo} alt="Skoove" width={180} height={54} sizes="176px" loading="lazy" className="h-auto w-44" /></a><p data-cms-field="tagline" className="my-4 font-bold">{content.tagline}</p></div>
        {groups.map((group, index) => <div key={group.id}>
          <h2 className="mb-4 text-base font-bold">{group.label}</h2>
          <ul className="m-0 list-none space-y-3 p-0 text-sm">{group.children?.map((link) => <li key={link.id}><a href={link.href} className="text-inherit no-underline hover:underline">{link.label}</a></li>)}</ul>
          {content.storeBadges?.[index] && <a className="mt-4 inline-block" href={content.storeBadges[index].href}><ResponsiveImage data-cms-field={`storeBadges.${index}.src`} src={content.storeBadges[index].src} alt={content.storeBadges[index].alt} width={content.storeBadges[index].width} height={content.storeBadges[index].height} sizes="144px" loading="lazy" className="h-auto w-36" /></a>}
        </div>)}
      </div>
      <div className="mt-10 grid gap-5 border-t border-white/25 pt-5 text-sm lg:grid-cols-2">
        <div>
          <div className="flex items-center gap-3">{content.socialIcons?.map((icon, index) => <a href={icon.href} key={index}><ResponsiveImage data-cms-field={`socialIcons.${index}.src`} src={icon.src} alt={icon.alt} width={icon.width} height={icon.height} sizes={`${icon.width}px`} loading="lazy" className="h-7 w-auto" /></a>)}</div>
          <p data-cms-field="copyright">{content.copyright}</p>
          {(regionLogo || content.regionText) && <div className="flex items-start gap-2 text-xs">{regionLogo && <ResponsiveImage data-cms-field="regionLogo" src={regionLogo} alt={content.regionLogoAlt ?? content.regionImage?.alt ?? ""} width={content.regionImage?.width} height={content.regionImage?.height} sizes="40px" loading="lazy" className="h-auto w-10" />}<p data-cms-field="regionText">{content.regionText}</p></div>}
        </div>
        <ul className="m-0 flex list-none flex-wrap items-start gap-4 p-0 lg:justify-end">{languages.map((language) => <li key={language.label}><a className="text-inherit no-underline hover:underline" href={language.href}>{language.label}</a></li>)}</ul>
      </div>
    </div>
  </footer>;
}
