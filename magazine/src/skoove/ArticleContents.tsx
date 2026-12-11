type ArticleContentsContent = {
  title?: string;
  links?: { label: string; href: string }[];
};

export default function ArticleContents({ content }: { content: ArticleContentsContent }) {
  if (!content.links?.length) return null;
  return <details data-skoove-contents className="not-prose group my-3 w-fit max-w-full rounded-md border border-[#dce6e3] bg-white px-4 py-3 text-[#103133]" open>
    <summary data-cms-field="title" className="flex cursor-pointer list-none items-center justify-between gap-5 text-[1.125rem] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
      {content.title}
      <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-sm border border-[#c2d0cd] text-base group-open:rotate-180">⌄</span>
    </summary>
    <ol className="mt-2 list-decimal space-y-0.5 ps-5 text-[0.9375rem] leading-6">
      {content.links.map((link, index) => <li key={index}>
        <a data-cms-field={`links.${index}.label`} className="font-medium !text-[#1e4b49] no-underline hover:underline focus-visible:underline" href={link.href}>{link.label}</a>
      </li>)}
    </ol>
  </details>;
}
