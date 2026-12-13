type ArticleContentsContent = {
  title?: string;
  links?: { label: string; href: string }[];
};

export default function ArticleContents({ content }: { content: ArticleContentsContent }) {
  if (!content.links?.length) return null;
  return <><details data-skoove-contents className="not-prose group my-3 w-full max-w-full rounded-sm border border-[#ddd] bg-[#f9f9f9] px-3 py-2 text-[#103133] md:w-fit" open>
    <summary data-cms-field="title" className="flex cursor-pointer list-none items-center justify-between gap-5 text-[1.25rem] font-normal focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
      {content.title}
      <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-sm border border-[#c2d0cd] text-base group-open:rotate-180">⌄</span>
    </summary>
    <ol className="mt-2 list-decimal space-y-1 ps-6 pr-3 text-base leading-[1.6]">
      {content.links.map((link, index) => <li key={index}>
        <a data-cms-field={`links.${index}.label`} className="font-normal !text-[#1e4b49] no-underline hover:underline focus-visible:underline" href={link.href}>{link.label}</a>
      </li>)}
    </ol>
  </details>
  <script dangerouslySetInnerHTML={{ __html: 'if (matchMedia("(max-width: 768px)").matches) document.currentScript.previousElementSibling.open = false;' }} />
  </>;
}
