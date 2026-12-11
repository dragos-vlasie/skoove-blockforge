import { ResponsiveImage } from "@blox-cms/sdk/image";

type Image = { src: string; alt?: string; width?: number; height?: number };
type Badge = Image & { href: string };
type Benefit = Image & { text: string };
type Content = {
  heading?: string;
  headingLevel?: "h1" | "h2";
  body?: string;
  points?: { label?: string; text: string }[];
  badges?: Badge[];
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  mobileImage?: string;
  mobileImageAlt?: string;
  mobileImageWidth?: number;
  mobileImageHeight?: number;
  imagePosition?: "start" | "end";
  tone?: "soft" | "plain";
  items?: Benefit[];
  href?: string;
  linkLabel?: string;
};

function LessonImage({ image, field, sizes, className, priority = false }: {
  image?: Image;
  field: string;
  sizes: string;
  className: string;
  priority?: boolean;
}) {
  if (!image?.src) return null;
  return <ResponsiveImage data-cms-field={field} src={image.src} alt={image.alt ?? ""} width={image.width || undefined} height={image.height || undefined}
    sizes={sizes} className={className} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" />;
}

export default function SkooveLessonSection({ block, content }: { block: { type: string }; content: Content }) {
  const { heading, headingLevel, body, points, badges, image, mobileImage, imagePosition, tone, items, href, linkLabel } = content;
  if (block.type === "CUSTOM:SKOOVE_LESSON_BENEFITS") {
    return <section data-skoove-lesson="benefits" className="mx-auto max-w-[70rem] px-6 py-8 md:py-12" aria-label={heading}>
      <ul className="grid list-none grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-4">
        {items?.map((item, index) => <li key={index} className="flex items-center gap-4 md:flex-col md:text-center">
          <LessonImage image={item} field={`items.${index}.src`} sizes="72px" className="size-[4.5rem] shrink-0 object-contain" />
          <span data-cms-field={`items.${index}.text`} className="font-bold leading-snug">{item.text}</span>
        </li>)}
      </ul>
    </section>;
  }
  if (block.type === "CUSTOM:SKOOVE_LESSON_LINK") {
    return href && linkLabel ? <div className="mx-auto max-w-[70rem] px-6 py-6">
      <a data-cms-field="linkLabel" className="text-sm font-semibold underline underline-offset-4" href={href}>{linkLabel}</a>
    </div> : null;
  }
  const hero = headingLevel === "h1";
  const Heading = hero ? "h1" : "h2";
  const desktopPicture = image && { src: image, alt: content.imageAlt, width: content.imageWidth, height: content.imageHeight };
  const mobilePicture = mobileImage && { src: mobileImage, alt: content.mobileImageAlt, width: content.mobileImageWidth, height: content.mobileImageHeight };
  const alternate = Boolean(desktopPicture && mobilePicture);
  const imageSizes = "(min-width: 1120px) 520px, (min-width: 768px) 46vw, calc(100vw - 48px)";
  return <section data-skoove-lesson={hero ? "hero" : "split"} className={tone === "soft" ? "bg-[#eaf6f0]" : hero ? "bg-white" : ""}>
    <div className={`relative mx-auto grid items-center gap-6 py-9 md:gap-10 md:py-14 ${hero ? "max-w-[72.5rem] overflow-hidden px-5 before:pointer-events-none before:absolute before:-top-32 before:-left-64 before:hidden before:h-[26rem] before:w-[22rem] before:rotate-[24deg] before:rounded-[50%] before:bg-[#98e2b7] md:before:block" : "max-w-[70rem] px-6"} ${desktopPicture || mobilePicture ? "md:grid-cols-2" : ""}`}>
      <div className="relative">
        {heading && <Heading data-cms-field="heading" className={`m-0 font-extrabold leading-tight text-[#103133] ${hero ? "text-[1.9375rem] md:text-[2.5rem]" : "text-[1.625rem] md:text-[2rem]"}`}>{heading}</Heading>}
        {body && <p data-cms-field="body" className="mt-4 whitespace-pre-line leading-relaxed">{body}</p>}
        {!!points?.length && <ul className="mt-4 list-disc space-y-3 ps-5 leading-relaxed">
          {points.map((point, index) => <li key={index}>
            {point.label && <strong data-cms-field={`points.${index}.label`}>{point.label}</strong>}
            <span data-cms-field={`points.${index}.text`}>{point.text}</span>
          </li>)}
        </ul>}
        {!!badges?.length && <div className="mt-5 flex flex-wrap gap-3">
          {badges.map((badge, index) => badge.href && <a key={index} href={badge.href} data-cms-field={`badges.${index}.href`} className="inline-flex min-h-11 items-center">
            <LessonImage image={badge} field={`badges.${index}.src`} sizes="(min-width: 1024px) 150px, 128px" className="h-auto w-32 lg:w-[150px]" />
          </a>)}
        </div>}
      </div>
      {(desktopPicture || mobilePicture) && <div className={imagePosition === "start" ? "relative md:col-start-1 md:row-start-1" : "relative"}>
        <LessonImage image={desktopPicture || mobilePicture || undefined} field={desktopPicture ? "image" : "mobileImage"} sizes={alternate ? "(min-width: 1120px) 520px, (min-width: 768px) 46vw, 1px" : imageSizes}
          className={`h-auto w-full object-contain ${alternate ? "hidden md:block" : ""}`} priority={hero} />
        {alternate && <LessonImage image={mobilePicture || undefined} field="mobileImage" sizes="(min-width: 768px) 1px, calc(100vw - 48px)" className="h-auto w-full object-contain md:hidden" />}
      </div>}
    </div>
  </section>;
}
