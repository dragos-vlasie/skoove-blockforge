import { ResponsiveImage } from "@blox-cms/sdk/image";

type Link = { label: string; href: string };

type EditorialHeaderContent = {
  title?: string;
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  breadcrumbs?: Link[];
  intro?: { text: string }[];
  navigationTitle?: string;
  navigationDetail?: string;
  groups?: (Link & { songs?: Link[] })[];
  steps?: (Link & { marker: string; tag: string; description: string })[];
};

export default function EditorialHeader({ content }: { content: EditorialHeaderContent }) {
  const { title, image, imageAlt, imageWidth, imageHeight, breadcrumbs, intro, navigationTitle, navigationDetail, groups, steps } = content;
  if (!title) return null;
  return <header data-skoove-editorial-header className={`not-prose mx-auto w-full px-[1.375rem] py-5 text-[#103133] sm:px-8 ${steps?.length ? "max-w-[75rem]" : "max-w-[56rem]"}`}>
    {!!breadcrumbs?.length && <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="flex flex-wrap gap-2 text-sm">
        {breadcrumbs.map((link, index) => <li key={index} className="flex items-center gap-2">
          <a href={link.href} data-cms-field={`breadcrumbs.${index}.label`} className="text-[#1e4b49] hover:underline">{link.label}</a>
          <span aria-hidden="true">›</span>
        </li>)}
        <li aria-current="page">{title}</li>
      </ol>
    </nav>}
    <div className={steps?.length ? "grid items-start gap-6 lg:grid-cols-[1fr_minmax(22rem,29.375rem)] lg:gap-12" : ""}>
      <div>
        <h1 data-cms-field="title" className={`mb-5 text-[2rem] font-bold leading-tight md:text-[2.3125rem] ${steps?.length ? "" : "md:text-center"}`}>{title}</h1>
        {image && <ResponsiveImage data-cms-field="image" src={image} alt={imageAlt ?? ""} width={imageWidth} height={imageHeight}
          className="mb-5 block h-auto w-full" sizes="(min-width: 1024px) 810px, calc(100vw - 44px)" fetchPriority="high" loading="eager" decoding="async" />}
        {intro?.map((p, index) => <p key={index} data-cms-field={`intro.${index}.text`} className="mb-4 text-lg leading-relaxed">{p.text}</p>)}
      </div>
      {!!steps?.length && <nav aria-label={navigationTitle} className="rounded-2xl border border-[#dde8e3] bg-white px-5 py-4 shadow-sm">
        <div className="mb-3 flex items-baseline justify-between gap-3 text-sm">
          <h2 data-cms-field="navigationTitle" className="font-extrabold uppercase tracking-wider text-[#177a62]">{navigationTitle}</h2>
          <span data-cms-field="navigationDetail" className="text-[#56675f]">{navigationDetail}</span>
        </div>
        <ul className="space-y-1.5">
          {steps.map((step, index) => <li key={index}>
            <a href={step.href} className="grid grid-cols-[2rem_1fr_auto] items-center gap-2 rounded-lg border border-[#dde8e3] p-2 no-underline hover:border-[#177a62] hover:bg-[#eef8f2] focus-visible:outline-2">
              <span aria-hidden="true" className="grid size-7 place-items-center rounded-md bg-[#e2f5e9] text-sm font-bold text-[#177a62]" data-cms-field={`steps.${index}.marker`}>{step.marker}</span>
              <span>
                {step.tag && <span className="mr-2 text-xs font-semibold text-[#177a62]" data-cms-field={`steps.${index}.tag`}>{step.tag}</span>}
                <span className="font-bold" data-cms-field={`steps.${index}.label`}>{step.label}</span>
                <span className="block text-sm text-[#56675f]" data-cms-field={`steps.${index}.description`}>{step.description}</span>
              </span>
              <span aria-hidden="true">→</span>
            </a>
          </li>)}
        </ul>
      </nav>}
    </div>
    {!!groups?.length && <nav aria-label={navigationTitle} className="rounded-sm border-s-[6px] border-[#2ec39f] bg-[#f4f8f6] px-4 py-5 sm:px-6">
      <h2 data-cms-field="navigationTitle" className="mb-2 text-sm font-bold uppercase tracking-wider text-[#146b56]">{navigationTitle}</h2>
      <p data-cms-field="navigationDetail" className="mb-3 leading-relaxed">{navigationDetail}</p>
      <ul className="divide-y divide-[#dce6e3]">
        {groups.map((group, index) => <li key={index} className="grid gap-2 py-2 sm:grid-cols-[8rem_1fr]">
          <a href={group.href} data-cms-field={`groups.${index}.label`} className="self-start font-bold text-[#126952] hover:underline">{group.label}</a>
          <ul className="flex flex-wrap gap-1.5">
            {group.songs?.map((song, songIndex) => <li key={songIndex}>
              <a href={song.href} data-cms-field={`groups.${index}.songs.${songIndex}.label`} className="block rounded-full border border-[#d1e6dc] bg-white px-2.5 py-0.5 text-sm text-[#1e4b49] hover:border-[#126952] hover:underline">{song.label}</a>
            </li>)}
          </ul>
        </li>)}
      </ul>
    </nav>}
  </header>;
}
