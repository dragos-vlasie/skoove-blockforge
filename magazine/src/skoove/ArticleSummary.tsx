type SummaryCard = { title: string; text: string };

export default function ArticleSummary({ content }: { content: { cards?: SummaryCard[] } }) {
  if (!content.cards?.length) return null;
  return <ul data-skoove-article-summary className="not-prose my-6 grid list-none gap-3 p-0 min-[721px]:grid-cols-3">
    {content.cards.map((card, index) => <li key={index} className="rounded-[10px] bg-[#f2f6f3] px-[18px] py-3.5 text-lg leading-normal">
      <strong data-cms-field={`cards.${index}.title`} className="mb-1 block font-bold">{card.title}</strong>
      <p data-cms-field={`cards.${index}.text`} className="!m-0">{card.text}</p>
    </li>)}
  </ul>;
}
