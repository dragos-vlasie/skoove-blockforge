import { ResponsiveImage } from "@blox-cms/sdk/image";

type ImageFields = { image?: string; imageAlt?: string; imageWidth?: number; imageHeight?: number };
type Author = ImageFields & { label?: string; name?: string; href?: string; bio?: string; credit?: string; social?: { href: string; label: string }[] };
type Related = { title?: string; layout?: "links" | "cards"; articles?: (ImageFields & { title: string; href: string })[] };

const validHref = (href?: string) => href && /^(?:https?:\/\/|\/(?!\/))/iu.test(href) ? href : undefined;

function ArticleAuthor({ content }: { content: Author }) {
  const href = validHref(content.href);
  return <><section data-skoove-author className="not-prose my-6 grid justify-items-center gap-[13px] border-t border-[var(--site-border)] pt-7 text-center text-lg leading-normal max-[544px]:px-[15px]">
    <p className="grid justify-items-center gap-[9px]">{content.label && <strong data-cms-field="label" className="block">{content.label}</strong>}
      {href ? <a href={href} data-cms-field="name" className="text-[#2ec39f] no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">{content.name}</a> : <span data-cms-field="name">{content.name}</span>}
    </p>
    {content.image && <ResponsiveImage data-cms-field="image" src={content.image} alt={content.imageAlt ?? ""} width={content.imageWidth || 164} height={content.imageHeight || 164}
      sizes="164px" loading="lazy" className="aspect-square w-[164px] rounded-full object-cover" />}
    {content.bio && <p data-cms-field="bio" className="mb-[12.6px] w-full whitespace-pre-line text-center leading-[36px]">{content.bio}</p>}
    {content.social?.length ? <ul className="flex flex-wrap justify-center gap-4">{content.social.map((link, index) => <li key={index}>
      <a href={validHref(link.href)} data-cms-field={`social.${index}.label`} className="underline underline-offset-2" target="_blank" rel="noopener">{link.label}</a>
    </li>)}</ul> : null}
  </section>
    {content.credit && <aside data-skoove-author-credit data-cms-field="credit" className="not-prose my-[30px] w-full border-2 border-[#2ec39f] bg-[#f7f7f7] px-[15px] text-start text-[18.24px] leading-[1.8] whitespace-pre-line min-[545px]:py-2.5 min-[922px]:text-xl">
      {content.credit}
    </aside>}
  </>;
}

function RelatedArticles({ content }: { content: Related }) {
  if (!content.articles?.length) return null;
  const cards = content.layout === "cards";
  return <section data-skoove-related-articles className="not-prose my-2.5 max-[544px]:px-[15px]">
    {content.title && <h2 data-cms-field="title" className="mb-4 pt-2.5 text-xl leading-[1.6] font-bold text-[var(--site-heading)] min-[922px]:text-[25px]">{content.title}</h2>}
    <ul className="m-0 list-none gap-x-4 gap-y-[15px] p-0 pt-2.5 sm:columns-2 min-[922px]:grid min-[922px]:grid-cols-3">
      {content.articles.map((article, index) => {
        const { imageWidth, imageHeight } = article;
        const aspectRatio = imageWidth && imageHeight ? `${imageWidth} / ${imageHeight}` : undefined;
        return <li key={index} className="mb-[15px] break-inside-avoid rounded-[3px] border border-[#efefef] bg-white p-[3px] text-center shadow-[0_1px_1px_rgb(0_0_0/0.18)] last:mb-0 min-[922px]:mb-0">
          <a href={validHref(article.href)} className="block text-[15.5px] leading-[var(--article-prose-leading,1.5)] text-[#666] no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 min-[922px]:text-[17px]">
            {cards && article.image && <ResponsiveImage data-cms-field={`articles.${index}.image`} src={article.image} alt={article.imageAlt ?? ""}
              width={imageWidth} height={imageHeight} sizes="(max-width: 330px) calc(100vw - 38px), (min-width: 922px) 250px, 300px"
              loading="lazy" className="mx-auto block h-auto max-w-full" style={aspectRatio ? { aspectRatio } : undefined} />}
            <strong data-cms-field={`articles.${index}.title`} className="my-1 block">{article.title}</strong>
          </a>
        </li>;
      })}
    </ul>
  </section>;
}

export default function ArticleEditorial({ block, content }: { block: { type: string }; content: Author & Related }) {
  return block.type === "CUSTOM:SKOOVE_ARTICLE_AUTHOR" ? <ArticleAuthor content={content} /> : <RelatedArticles content={content} />;
}
