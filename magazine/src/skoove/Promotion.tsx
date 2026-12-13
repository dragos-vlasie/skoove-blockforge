import { ResponsiveImage } from "@blox-cms/sdk/image";
import type { CSSProperties } from "react";

type Action = { label: string; href: string; newTab?: boolean };
type PromotionContent = {
  title?: string;
  topic?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  framing?: "natural" | "close";
  desktopOnly?: boolean;
  background?: string;
  style?: "dark" | "light" | "slim";
  buttonLabel?: string;
  buttonHref?: string;
  buttonNewTab?: boolean;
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
  return <a data-cms-field={field} className={className} href={action.href}
    target={action.newTab ? "_blank" : undefined} rel={action.newTab ? "noopener" : undefined}>
    {action.label}
    {arrow && <span aria-hidden="true" className="shrink-0 text-lg leading-none">→</span>}
  </a>;
}

export default function SkoovePromotion({ block, content }: { block: { type: string }; content: PromotionContent }) {
  const top = block.type === "CUSTOM:SKOOVE_TOP_BANNER";
  const sidebar = block.type === "CUSTOM:SKOOVE_SIDEBAR";
  const bottom = block.type === "CUSTOM:SKOOVE_BOTTOM_BANNER";
  const inline = !top && !sidebar && !bottom;
  const compact = top && content.style === "slim";
  const visibility = content.desktopOnly ? "hidden min-[922px]:block" : "";
  const dark = content.style === "dark";
  const button = { label: content.buttonLabel || "", href: content.buttonHref || "", newTab: content.buttonNewTab };
  const buttonClass = `!inline-flex min-h-11 flex-wrap items-center justify-center gap-2 bg-[#e27b4b] px-4 py-2 text-center font-bold !text-[#0b1e1f] !no-underline hover:bg-[#cb6a3d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b1e1f] ${compact ? "rounded-full text-sm" : sidebar ? "min-h-12 w-full" : "min-h-12 rounded-xl"}`;
  const configuredBackground = content.background;
  const background = configuredBackground && /^#[\da-f]{6}$/i.test(configuredBackground)
    ? configuredBackground
    : dark ? "#0b1e1f" : top ? "#cef7df" : "#e4f6ed";
  const foreground = dark ? "#ffffff" : "#103133";
  const secondary = dark ? "#cfe0d7" : foreground;
  const style = {
    "--promotion-bg": background,
    "--promotion-text": readableColor(background, foreground),
    "--promotion-secondary": readableColor(background, secondary),
  } as CSSProperties;
  const picture = content.image && <ResponsiveImage data-cms-field="image" src={content.image} alt={content.imageAlt ?? ""}
    width={content.imageWidth || undefined} height={content.imageHeight || undefined}
    sizes={sidebar ? "(min-width: 1024px) 295px, calc(100vw - 44px)" : compact ? "44px" : "(min-width: 1100px) 270px, (min-width: 768px) 32vw, calc(100vw - 44px)"}
    className={compact ? "size-9 shrink-0 object-contain md:size-11" : `block h-auto w-full ${dark ? "h-full object-cover" : "object-contain"} ${dark && inline ? "@min-[600px]:absolute @min-[600px]:inset-0" : ""} ${dark && content.framing === "close" ? "scale-125" : ""}`}
    loading="lazy" decoding="async" />;
  const reassurance = content.reassurance && <p className={`!m-0 flex items-center gap-1.5 !text-[var(--promotion-secondary)] ${compact ? "text-xs" : "text-sm"}`}>
    {content.icon && <span data-cms-field="icon" aria-hidden="true" className="inline-grid size-4 shrink-0 place-items-center rounded-full bg-[#2ec39f] text-[10px] text-[#0b1e1f]">{content.icon}</span>}
    <span data-cms-field="reassurance">{content.reassurance}</span>
  </p>;

  if (top && content.topics?.length) return <section data-skoove-promotion="top" data-skoove-lesson-banner className={`bg-[var(--promotion-bg)] px-4 py-3 text-[var(--promotion-text)] min-[922px]:px-8 ${visibility}`} style={style}>
    <div className="mx-auto grid min-h-[197px] max-w-[1240px] content-center justify-items-center gap-4 min-[922px]:min-h-[176px] min-[922px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,auto)] min-[922px]:items-center min-[922px]:justify-items-start min-[922px]:gap-6">
      <div className="w-full max-w-[350px] justify-self-start min-[922px]:max-w-[275px]">
        <strong data-cms-field="title" className="block text-2xl leading-normal font-bold">{content.title}</strong>
        <p data-cms-field="description" className="mt-3 text-xl leading-[1.22]">{content.description}</p>
      </div>
      <ul className="hidden flex-wrap items-start justify-between gap-6 min-[922px]:flex xl:gap-12">
        {content.topics.map((topic, index) => <li key={index} className="grid justify-items-center gap-1 text-base font-semibold">
          <ResponsiveImage data-cms-field={`topics.${index}.image`} src={topic.image} alt={topic.imageAlt ?? ""} width={topic.imageWidth}
            height={topic.imageHeight} className="size-[100px] object-contain xl:size-[142px]" sizes="(min-width: 1280px) 142px, 100px" loading="lazy" decoding="async" />
          <span data-cms-field={`topics.${index}.label`}>{topic.label}</span>
        </li>)}
      </ul>
      <ActionLink action={button} field="buttonLabel" arrow={false}
        className="!inline-flex min-h-14 w-[190px] items-center justify-center bg-[#e27b4b] px-4 text-lg font-bold !text-[#0b1e1f] !no-underline hover:bg-[#cb6a3d] focus-visible:outline-2 focus-visible:outline-offset-2" />
    </div>
  </section>;

  if (compact) return <section data-skoove-promotion="top" className={`bg-[var(--promotion-bg)] px-4 py-2 text-[var(--promotion-text)] ${visibility}`} style={style}>
    <div className="mx-auto flex min-h-12 max-w-[77.5rem] flex-wrap items-center justify-center gap-x-3 gap-y-2">
      {picture}
      {content.title && <strong data-cms-field="title" className="text-base leading-tight">{content.title}</strong>}
      {content.description && <span data-cms-field="description" className="text-xs text-[var(--promotion-secondary)]">{content.description}</span>}
      <ActionLink action={button} field="buttonLabel" className={buttonClass} />
      {reassurance}
    </div>
  </section>;

  const placement = top ? "top" : sidebar ? "sidebar" : bottom ? "bottom" : "inline";
  return <section data-skoove-promotion={placement} className={`not-prose ${visibility} ${bottom ? "mx-auto my-8 w-full max-w-[77.5rem] px-4" : inline ? "@container my-7" : ""}`}>
    <div style={style} className={`relative overflow-hidden bg-[var(--promotion-bg)] ${top ? "" : "rounded-[20px]"} text-[var(--promotion-text)] ${inline && picture ? "grid @min-[600px]:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]" : ""} ${!inline && !sidebar && picture ? "grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : ""}`}>
      {picture && <div className={`relative overflow-hidden ${dark ? "after:pointer-events-none after:absolute after:inset-0 after:bg-linear-to-b after:from-transparent after:from-55% after:to-[var(--promotion-bg)]" : ""} ${dark && inline ? "aspect-[2/1] @min-[600px]:aspect-auto @min-[600px]:min-h-44 @min-[600px]:after:bg-linear-to-r" : dark ? "aspect-[6/5]" : ""}`}>{picture}</div>}
      <div className="grid min-w-0 content-center justify-items-start gap-3 p-[22px]">
        {content.topic && <p data-cms-field="topic" className="!m-0 w-fit rounded-full bg-[#2ec39f] px-2.5 py-1 text-xs font-bold !text-[#103133]">{content.topic}</p>}
        {content.title && <h2 data-cms-field="title" className="!m-0 text-2xl font-black leading-tight !text-inherit">{content.title}</h2>}
        {content.description && <p data-cms-field="description" className="!m-0 text-base leading-snug !text-[var(--promotion-secondary)]">{content.description}</p>}
        {!!content.features?.length && <ul className="!m-0 grid list-disc gap-2 pl-5 text-sm !text-[var(--promotion-secondary)]">{content.features.map((feature, index) => <li key={index}>
          <strong data-cms-field={`features.${index}.title`} className="!text-inherit">{feature.title}</strong>{" "}
          <span data-cms-field={`features.${index}.text`}>{feature.text}</span>
        </li>)}</ul>}
        <ActionLink action={button} field="buttonLabel" className={buttonClass} />
        {content.ends && <p data-cms-field="ends" className="!m-0 text-xs !text-[var(--promotion-secondary)]">{content.ends}</p>}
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
