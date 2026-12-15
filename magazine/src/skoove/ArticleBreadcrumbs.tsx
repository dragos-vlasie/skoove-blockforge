type Breadcrumb = { label: string; href: string };

export default function ArticleBreadcrumbs({ block, content, subject }: {
  block: { type: string }; content: { links?: Breadcrumb[]; label?: string; desktopOnly?: boolean };
  subject?: { title?: string; kind?: string; templateId?: string };
}) {
  const mobile = block.type === "CUSTOM:SKOOVE_MOBILE_BREADCRUMBS";
  const links = content.links?.filter(link => link.label && /^(?:https?:\/\/|\/(?!\/))/iu.test(link.href));
  if (!links?.length || !subject?.title) return null;
  const visibility = mobile ? "flex min-[922px]:hidden" : content.desktopOnly ? "hidden min-[922px]:flex" : "flex!";
  const articleHeader = subject.kind === "collectionEntry" || subject.templateId === "article-standard";
  const spacing = mobile ? "mt-5 px-[15px] text-[18.24px] leading-[1.8] min-[545px]:px-0" : "mb-[11px]! text-xl leading-normal";
  const mobileArticleHeader = articleHeader && !mobile && !content.desktopOnly
    ? "max-[921px]:mb-7! max-[921px]:px-[15px] max-[921px]:leading-[1.833]" : "";
  const articleTrailWidth = articleHeader && !mobile
    ? "min-[922px]:w-[min(73.75rem,calc(100vw-2*var(--site-gutter)))] min-[922px]:max-w-none min-[922px]:justify-self-start" : "";
  return <nav data-skoove-breadcrumbs={mobile ? "mobile" : "desktop"} aria-label={content.label || "Breadcrumb"}
    className={`${visibility} ${spacing} ${mobileArticleHeader} ${articleTrailWidth} mx-auto max-w-[var(--site-container-width)] flex-wrap items-baseline gap-x-1.5 text-[#699794]`}>
    {links.map((link, index) => <span key={index} className="inline-flex items-baseline gap-1.5">
      <a data-cms-field={`links.${index}.label`} className="text-[#2ec39f]! no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2" href={link.href}>{link.label}</a>
      <span aria-hidden="true">&gt;</span>
    </span>)}
    <span aria-current="page">{subject.title}</span>
  </nav>;
}
