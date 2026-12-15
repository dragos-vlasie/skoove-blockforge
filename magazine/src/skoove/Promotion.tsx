import { ResponsiveImage } from "@blox-cms/sdk/image";
import type { CSSProperties } from "react";

type Action = { label: string; href: string; newTab?: boolean };
export type PromotionContent = {
  title?: string;
  topic?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  framing?: "natural" | "close";
  desktopOnly?: boolean;
  showOnTablet?: boolean;
  background?: string;
  style?: "dark" | "light" | "slim" | "musical-journey";
  buttonLabel?: string;
  buttonHref?: string;
  buttonNewTab?: boolean;
  mobileHidden?: boolean;
  reassurance?: string;
  icon?: string;
  ends?: string;
  offerTitle?: string;
  offerDescription?: string;
  features?: { title: string; text: string }[];
  topics?: { label: string; image: string; imageAlt?: string; imageWidth: number; imageHeight: number }[];
  links?: Action[];
  badges?: (Action & { image: string; width: number; height: number })[];
};

function luminance(hex: string) {
  const channels = [1, 3, 5].map(offset => {
    const channel = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function readableColor(background: string, preferred: string) {
  const base = luminance(background) + 0.05;
  const text = luminance(preferred) + 0.05;
  if (Math.max(base, text) / Math.min(base, text) >= 4.5) return preferred;
  return base / 0.05 >= 1.05 / base ? "#000000" : "#ffffff";
}

function ActionLink({ action, field, className, arrow = true }: { action: Action; field: string; className: string; arrow?: boolean }) {
  if (!action.href || !action.label) return null;
  return <a data-cms-field={field} className={`${className} [text-shadow:none]`} href={action.href}
    target={action.newTab ? "_blank" : undefined} rel={action.newTab ? "noopener" : undefined}>
    {action.label}
    {arrow && <span aria-hidden="true" className="relative inline-block h-3.5 w-4 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:-translate-y-1/2 before:border-t-2 after:absolute after:right-0.5 after:top-1/2 after:size-2 after:-translate-y-1/2 after:rotate-45 after:border-t-2 after:border-r-2" />}
  </a>;
}

function MusicalJourney({ id, content, fieldPrefix }: { id?: string; content: PromotionContent; fieldPrefix: string }) {
  const field = (name: string) => `${fieldPrefix}${name}`;
  const button = { label: content.buttonLabel || "", href: content.buttonHref || "", newTab: content.buttonNewTab };
  const buttonClass = "mx-auto mt-[30px] mb-2.5 block w-fit max-w-full bg-[#ff8a3c] px-[80px] py-5 text-center text-[19px] leading-none font-normal text-white! no-underline! focus-visible:outline-2 focus-visible:outline-offset-2";
  const srcSet = content.image === "/article-media/footer-journey-720.webp"
    ? "/article-media/footer-journey-360.webp 360w, /article-media/footer-journey-720.webp 720w" : undefined;

  return <section id={id} data-skoove-promotion="bottom" className="not-prose relative mt-[30px] flow-root w-full bg-[#367471] pt-5 font-[family-name:Lato,sans-serif] text-white antialiased">
    <img aria-hidden="true" alt="" src="/article-media/footer-journey-curve.jpg" loading="lazy" decoding="async" width={1440} height={196}
      className="pointer-events-none absolute inset-0 size-full object-contain object-top" />
    <div data-journey-content className="relative my-[30px] max-[767px]:px-[15px] max-[767px]:pt-5 max-[767px]:pb-[15px] min-[1281px]:mx-auto min-[1281px]:mt-0 min-[1281px]:mb-[70px] min-[1281px]:max-w-[1130px] min-[1281px]:pt-[90px]">
      <div data-journey-row className="min-[940px]:flex min-[940px]:items-center">
        <div data-journey-copy className="flow-root min-w-0 min-[940px]:flex-[1_1_150px]">
          {content.title && <h2 data-cms-field={field("title")} className="mt-0 mb-10 pl-2.5 text-center text-[29px] leading-[1.2] font-semibold text-white min-[768px]:text-[38.6667px]">{content.title}</h2>}
          {!!content.features?.length && <ul className="mt-0 mb-[.5em] ml-[1em] list-none p-0 text-[18.24px] min-[545px]:text-xl">
            {content.features.map((feature, index) => <li key={index} className="relative mb-2.5 max-w-[652px] pl-[30px] text-[17px] leading-[1.75] before:absolute before:top-0 before:left-0 before:size-5 before:bg-[url(/article-media/footer-journey-check.png)] before:bg-contain before:bg-no-repeat before:content-['']">
              <span className="relative -top-[9px]">
                <strong data-cms-field={field(`features.${index}.title`)} className="font-bold">{feature.title}</strong>{" "}
                <span data-cms-field={field(`features.${index}.text`)}>{feature.text}</span>
              </span>
            </li>)}
          </ul>}
          <ActionLink action={button} field={field("buttonLabel")} className={buttonClass} arrow={false} />
          {content.links?.map((link, index) => <ActionLink key={index} action={link} field={field(`links.${index}.label`)} className={buttonClass} arrow={false} />)}
        </div>
        {content.image && <div className="relative flex min-w-0 flex-1 items-center justify-center">
          <ResponsiveImage data-cms-field={field("image")} src={content.image} srcSet={srcSet} alt={content.imageAlt ?? ""}
            width={content.imageWidth || undefined} height={content.imageHeight || undefined}
            sizes="(max-width: 767px) calc(95vw - 28.5px), 450px" loading="lazy" decoding="async" fetchPriority="low"
            className="block h-auto max-[767px]:mt-2.5 max-[767px]:w-[95%] min-[768px]:w-[450px] min-[768px]:max-w-full min-[768px]:pt-5 min-[940px]:absolute min-[940px]:right-0 min-[940px]:max-w-none" />
        </div>}
      </div>
    </div>
  </section>;
}

export default function SkoovePromotion({ block, content, fieldPrefix = "" }: { block: { id?: string; type: string }; content: PromotionContent; fieldPrefix?: string }) {
  const field = (name: string) => `${fieldPrefix}${name}`;
  const top = block.type === "CUSTOM:SKOOVE_TOP_BANNER";
  const sidebar = block.type === "CUSTOM:SKOOVE_SIDEBAR";
  const bottom = block.type === "CUSTOM:SKOOVE_BOTTOM_BANNER";
  if (bottom && content.style === "musical-journey") return <MusicalJourney id={block.id} content={content} fieldPrefix={fieldPrefix} />;
  const inline = !top && !sidebar && !bottom;
  const compact = top && content.style === "slim";
  const slimDesktop = compact && content.mobileHidden;
  const visibility = content.mobileHidden ? "hidden min-[922px]:block" : content.desktopOnly ? "hidden md:block" : "";
  const dark = content.style === "dark";
  const button = { label: content.buttonLabel || "", href: content.buttonHref || "", newTab: content.buttonNewTab };
  const buttonBase = "inline-flex! min-h-11 items-center justify-center bg-[#e27b4b] text-center leading-[1.3] font-bold no-underline! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";
  const buttonClass = `${buttonBase} flex-wrap gap-2 px-3.5 py-2 hover:bg-[#cb6a3d] ${dark ? "text-white!" : "text-[#0b1e1f]!"} ${sidebar ? "min-h-12 w-full" : "min-h-12 rounded-xl"}`;
  const configuredBackground = content.background;
  const background = configuredBackground && /^#[\da-f]{6}$/i.test(configuredBackground)
    ? configuredBackground
    : dark ? "#0b1e1f" : content.topics?.length ? "#e4ffee" : top ? "#cef7df" : "#e4f6ed";
  const foreground = dark ? "#ffffff" : "#103133";
  const secondary = dark ? "#cfe0d7" : foreground;
  const style = {
    "--promotion-bg": background,
    "--promotion-text": readableColor(background, foreground),
    "--promotion-secondary": readableColor(background, secondary),
  } as CSSProperties;
  const picture = content.image && <ResponsiveImage data-cms-field={field("image")} src={content.image} alt={content.imageAlt ?? ""}
    width={content.imageWidth || undefined} height={content.imageHeight || undefined}
    sizes={sidebar ? "(min-width: 1024px) 295px, calc(100vw - 44px)" : compact ? "44px" : "(min-width: 1100px) 270px, (min-width: 768px) 32vw, calc(100vw - 44px)"}
    className={compact ? "size-9 shrink-0 object-contain md:size-11" : `block h-auto w-full ${dark ? "h-full object-cover" : "object-contain"} ${dark && inline ? "@min-[600px]:absolute @min-[600px]:inset-0" : ""} ${dark && content.framing === "close" ? "scale-125" : ""}`}
    loading="lazy" fetchPriority={sidebar || inline || bottom ? "low" : undefined}
    deferUntilVisible={sidebar || inline || bottom} decoding="async" />;
  const reassurance = content.reassurance && <p className={`!m-0 flex items-center gap-1.5 !text-[var(--promotion-secondary)] ${compact ? "text-xs" : "text-[15px] leading-[1.3]"}`}>
    {content.icon && <span data-cms-field={field("icon")} aria-hidden="true" className="inline-grid size-4 shrink-0 place-items-center rounded-full bg-[#2ec39f] text-[10px] text-[#0b1e1f]">{content.icon}</span>}
    <span data-cms-field={field("reassurance")}>{content.reassurance}</span>
  </p>;

  if (top && content.topics?.length) return <section data-skoove-promotion="top" className={`bg-[var(--promotion-bg)] px-4 py-3 text-[var(--promotion-text)] min-[922px]:px-8 ${visibility}`} style={style}>
    <div className="mx-auto grid min-h-[197px] max-w-[1240px] content-center justify-items-center gap-4 min-[922px]:min-h-[128px] min-[922px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,auto)] min-[922px]:items-center min-[922px]:justify-items-start min-[922px]:gap-6">
      <div className="w-full max-w-[350px] justify-self-start min-[922px]:max-w-[275px]">
        <strong data-cms-field="title" className="block text-2xl font-bold leading-normal">{content.title}</strong>
        <p data-cms-field="description" className="mt-3 text-xl leading-[1.22]">{content.description}</p>
      </div>
      <ul className="hidden flex-wrap items-start justify-between gap-6 min-[922px]:flex xl:gap-12">
        {content.topics.map((topic, index) => <li key={index} className="grid justify-items-center gap-1 text-base font-semibold">
          <ResponsiveImage data-cms-field={`topics.${index}.image`} src={topic.image} alt={topic.imageAlt ?? ""} width={topic.imageWidth}
            height={topic.imageHeight} className="size-[100px] object-contain" sizes="100px" loading="lazy" decoding="async" />
          <span data-cms-field={`topics.${index}.label`}>{topic.label}</span>
        </li>)}
      </ul>
      <ActionLink action={button} field="buttonLabel" arrow={false}
        className="inline-flex min-h-14 w-[190px] items-center justify-center bg-[#e27b4b] px-4 text-center text-lg font-bold text-[#0b1e1f] no-underline hover:bg-[#cb6a3d] focus-visible:outline-2 focus-visible:outline-offset-2" />
    </div>
  </section>;

  if (compact) return <section data-skoove-promotion="top" className={`bg-[var(--promotion-bg)] px-4 py-2 text-[var(--promotion-text)] ${visibility}`} style={style}>
    <div className="mx-auto flex min-h-12 max-w-[77.5rem] flex-wrap items-center justify-center gap-x-3 gap-y-2">
      {picture}
      {content.topic && !slimDesktop && <span data-cms-field="topic" className="rounded-full bg-[#2ec39f] px-2.5 py-1 text-xs font-bold text-[#103133]">{content.topic}</span>}
      {content.title && <strong data-cms-field="title" className="text-base leading-tight">{content.title}</strong>}
      {content.description && !slimDesktop && <span data-cms-field="description" className="text-xs text-[var(--promotion-secondary)]">{content.description}</span>}
      <ActionLink action={button} field="buttonLabel"
        className={`${buttonBase} gap-2.5 rounded-[999px] px-5 py-3 text-sm text-white! [&>span]:size-5 [&>span]:before:inset-x-0.5 [&>span]:after:right-1`} />
      {!slimDesktop && reassurance}
    </div>
  </section>;

  const placement = top ? "top" : sidebar ? "sidebar" : bottom ? "bottom" : "inline";
  return <section data-skoove-promotion={placement} data-skoove-tablet-sidebar={sidebar && content.showOnTablet ? "" : undefined} className={`not-prose ${visibility} ${bottom ? "mx-auto my-8 w-full max-w-[77.5rem] px-4" : inline ? "@container my-7 max-[544px]:mx-[15px]" : ""}`}>
    <div style={style} className={`relative overflow-hidden bg-[var(--promotion-bg)] ${top ? "" : "rounded-[20px]"} text-[var(--promotion-text)] ${inline && picture ? "grid @min-[600px]:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]" : ""} ${!inline && !sidebar && picture ? "grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : ""}`}>
      {picture && <div className={`relative overflow-hidden ${dark ? "after:pointer-events-none after:absolute after:inset-0 after:bg-linear-to-b after:from-transparent after:from-55% after:to-[var(--promotion-bg)]" : ""} ${dark && inline ? "aspect-[2/1] @min-[600px]:aspect-auto @min-[600px]:min-h-44 @min-[600px]:after:bg-linear-to-r" : dark ? "aspect-[6/5]" : ""}`}>{picture}</div>}
      <div className="grid min-w-0 content-center justify-items-start gap-3 p-[22px]">
        {content.topic && <p data-cms-field={field("topic")} className="!m-0 w-fit rounded-full bg-[#2ec39f] px-2.5 py-[5px] text-xs leading-[1.3] font-bold !text-[#0b1e1f]">{content.topic}</p>}
        {content.title && <h2 data-cms-field={field("title")} className={`!m-0 leading-tight !text-inherit ${sidebar ? "text-[23px] font-black" : "text-2xl font-black"}`}>{content.title}</h2>}
        {content.description && <p data-cms-field={field("description")} className="!m-0 text-[16.5px] leading-[1.45] !text-[var(--promotion-secondary)]">{content.description}</p>}
        {!!content.features?.length && <ul className="!m-0 grid list-disc gap-2 pl-5 text-sm !text-[var(--promotion-secondary)]">{content.features.map((feature, index) => <li key={index}>
          <strong data-cms-field={`features.${index}.title`} className="!text-inherit">{feature.title}</strong>{" "}
          <span data-cms-field={`features.${index}.text`}>{feature.text}</span>
        </li>)}</ul>}
        <ActionLink action={button} field={field("buttonLabel")} className={buttonClass} />
        {content.ends && <p data-cms-field={field("ends")} className="!m-0 text-xs !text-[var(--promotion-secondary)]">{content.ends}</p>}
        {reassurance}
        {content.offerTitle && <h3 data-cms-field="offerTitle" className="!m-0 text-lg font-bold !text-inherit">{content.offerTitle}</h3>}
        {content.offerDescription && <p data-cms-field="offerDescription" className="!m-0 text-sm !text-[var(--promotion-secondary)]">{content.offerDescription}</p>}
        {content.links?.map((link, index) => <ActionLink key={index} action={link} field={`links.${index}.label`} className={buttonClass} />)}
      </div>
    </div>
    {!!content.badges?.length && <div className="mt-4 flex flex-wrap gap-2">{content.badges.map((badge, index) => <a key={index} href={badge.href}>
      <ResponsiveImage data-cms-field={`badges.${index}.image`} src={badge.image} alt={badge.label} width={badge.width} height={badge.height} sizes="130px" className="h-auto w-[130px]" loading="lazy" />
    </a>)}</div>}
  </section>;
}
