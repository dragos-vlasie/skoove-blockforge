type ArticleContentsContent = {
  title?: string;
  links?: { label: string; href: string }[];
};

export default function ArticleContents({ content }: { content: ArticleContentsContent }) {
  if (!content.links?.length) return null;
  return <details data-skoove-contents className="not-prose my-6 w-full max-w-[32rem] rounded-lg border border-[#cddad7] bg-white px-4 py-2 text-[#103133]" open>
    <summary data-cms-field="title" className="cursor-pointer py-1.5 font-bold">{content.title}</summary>
    <ol className="my-2 list-decimal space-y-1.5 ps-6 text-[0.9375rem]">
      {content.links.map((link, index) => <li key={index}>
        <a data-cms-field={`links.${index}.label`} className="font-medium !text-[#1e4b49] underline underline-offset-2" href={link.href}>{link.label}</a>
      </li>)}
    </ol>
  </details>;
}
