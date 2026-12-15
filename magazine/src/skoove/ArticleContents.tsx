type ArticleContentsContent = {
  title?: string;
  links?: { label: string; href: string; level?: number }[];
  listStyle?: "numbered" | "bullet";
  start?: number;
};

const validHref = (href: string) => /^(?:#.+|\/blog\/[^\s]*#.+)$/u.test(href ?? "");

export default function ArticleContents({ content }: { content: ArticleContentsContent }) {
  const links = (content.links ?? []).flatMap((link, index) => validHref(link.href) ? [{ ...link, index }] : []);
  if (!links.length) return null;
  const firstLevel = Math.min(...links.map(link => link.level ?? 1));
  const List = content.listStyle === "bullet" ? "ul" : "ol";
  const start = typeof content.start === "number" && Number.isSafeInteger(content.start) ? content.start : 1;
  const contents = <>
    <summary data-cms-field="title" className="flex h-[35px] cursor-pointer list-none items-center justify-between gap-5 text-[21px] font-medium leading-none focus-visible:outline-2 focus-visible:outline-offset-2 min-[922px]:h-[39px] [&::-webkit-details-marker]:hidden">
      {content.title}
      <span aria-hidden="true" className="flex h-[34px] w-[45px] shrink-0 items-center justify-center gap-1 rounded-[3px] border border-[#ccc] text-[#444]">
        <span className="h-[11px] w-[13px] border-y-2 border-current before:mt-[3px] before:block before:border-t-2 before:border-current" />
        <span className="text-[10px] leading-none">▴▾</span>
      </span>
    </summary>
    <List {...(List === "ol" && start !== 1 ? { start } : {})} className="m-0 list-none p-0 text-[18.05px] leading-[30.4px]">
      {links.map((link, position) => <li key={link.index} style={{ marginInlineStart: `${Math.min(4, Math.max(0, (link.level ?? firstLevel) - firstLevel))}rem` }}>
        <a data-cms-field={`links.${link.index}.label`} className="inline-flex items-baseline gap-1.5 font-medium text-[#103133]! no-underline hover:underline focus-visible:underline" href={link.href}>
          <span aria-hidden="true" className="shrink-0">{List === "ul" ? "•" : `${position + start}.`}</span><span>{link.label}</span>
        </a>
      </li>)}
    </List>
  </>;
  const box = "not-prose my-3 max-w-full rounded-md border border-[#e1e1e1] bg-white py-2.5 ps-2.5 pe-5 text-[#103133]";
  return <div data-skoove-contents className="px-[var(--site-gutter)] [[data-article-body]_&]:px-0 max-[921px]:[[data-article-body]_&]:px-2.5">
    <details className={`${box} w-full min-[922px]:hidden`}>{contents}</details>
    <details className={`${box} hidden w-fit min-[922px]:block`} open>{contents}</details>
  </div>;
}
