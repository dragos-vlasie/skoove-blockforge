type Breadcrumb = { label: string; href: string };

export default function ArticleBreadcrumbs({ content, subject }: {
  content: { links?: Breadcrumb[]; label?: string };
  subject?: { title?: string };
}) {
  if (!content.links?.length || !subject?.title) return null;
  return <nav data-skoove-article-breadcrumbs aria-label={content.label || "Breadcrumb"}
    className="hidden flex-wrap items-baseline gap-x-1 text-[1.125rem] leading-normal text-[#3f7b74] min-[922px]:flex">
    {content.links.map((link, index) => <span key={index} className="inline-flex items-baseline gap-1">
      <a data-cms-field={`links.${index}.label`} className="text-inherit no-underline hover:underline" href={link.href}>{link.label}</a>
      <span aria-hidden="true">›</span>
    </span>)}
    <span aria-current="page">{subject.title}</span>
  </nav>;
}
