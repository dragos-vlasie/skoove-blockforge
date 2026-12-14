import { createElement } from "react";
import { diagramAttributes, type Diagram, type GuideCard } from "./pianoNotesData";

function Drawing({ diagram, className }: { diagram: Diagram; className: string }) {
  if (!/^\d+ \d+ \d+ \d+$/.test(diagram.viewBox)) return null;
  return <svg viewBox={diagram.viewBox} aria-hidden="true" className={`block h-auto w-full min-w-0 ${className}`}>
    {diagram.shapes.map(({ tag, attrs, text }, index) => {
      const safe = diagramAttributes(tag, attrs);
      return safe ? createElement(tag, { ...safe, key: index }, tag === "text" ? text : undefined) : null;
    })}
  </svg>;
}

function GuideArt({ card, index }: { card: GuideCard; index: number }) {
  const diagrams = card.diagrams ?? [];
  const notes = card.notes ?? [];
  const callouts = card.callouts ?? [];
  const accidental = notes.length > 0 && diagrams.length > 0;
  const keyboard = diagrams.length === 1 && callouts.length > 0;
  if (!diagrams.length && !notes.length && !callouts.length) return null;

  return <div className={accidental ? "flex min-w-0 items-stretch gap-2" : "flex min-w-0 flex-wrap items-center gap-3.5 min-[761px]:flex-nowrap"}>
    {notes.length > 0 && <div className={accidental ? "contents" : "flex w-full flex-wrap gap-1.5"}>
      {notes.map((note, position) => <div key={position} className={`grid min-w-9 place-content-center rounded-[9px] border text-center font-bold ${accidental ? "basis-[74px] shrink-0 py-2.5 text-xl leading-[1.8]" : "grow basis-9 py-[9px] text-lg leading-[1.8]"} ${note.highlighted ? "border-[#2fa37f] bg-[#d9f3ea] text-[#2fa37f]" : "border-[#dcdcdc] bg-white"}`}>
        <span data-cms-field={`cards.${index}.notes.${position}.label`}>{note.label}</span>
        {note.detail && <small data-cms-field={`cards.${index}.notes.${position}.detail`} className="text-[11px] font-normal text-[#555]">{note.detail}</small>}
      </div>)}
    </div>}
    {accidental && <span aria-hidden="true" className="hidden shrink-0 text-[28px] leading-[1.8] font-bold text-[#2fa37f] min-[761px]:block">=</span>}
    {diagrams.map((diagram, position) => <Drawing key={position} diagram={diagram} className={
      accidental ? "max-w-[140px] flex-1" : keyboard ? "basis-full min-[761px]:flex-[1_1_70%]" : "basis-full min-[761px]:flex-1"
    } />)}
    {callouts.length > 0 && <div className={keyboard ? "basis-full min-[761px]:basis-[30%]" : "order-2 grid basis-full gap-2 min-[761px]:order-0 min-[761px]:basis-[26%] min-[761px]:shrink-0"}>
      {callouts.map((tip, position) => <div key={position} className={`bg-white text-[13px] ${keyboard ? "rounded-xl p-3 leading-[1.5]" : "rounded-[10px] px-2.5 py-[9px] leading-[1.4]"}`}>
        <strong data-cms-field={`cards.${index}.callouts.${position}.title`} className={keyboard ? "mb-1 block text-[#2fa37f]" : "block"}>{tip.title}</strong>
        <span data-cms-field={`cards.${index}.callouts.${position}.text`}>{tip.text}</span>
      </div>)}
    </div>}
  </div>;
}

export default function NoteGuide({ content }: { content: { label?: string; answer?: string; cards?: GuideCard[] } }) {
  return <section data-skoove-note-guide className="not-prose mx-auto my-6 w-[calc(100%-50px)] max-w-[790px] rounded-[18px] border-2 border-[#62cdaa] bg-white p-3.5 text-[#1d1d1d] min-[761px]:w-[calc(100%-20px)] min-[761px]:p-5">
    <p className="mb-4 text-lg leading-normal"><strong data-cms-field="label" className="text-[#2fa37f]">{content.label}</strong>{" "}
      <span data-cms-field="answer">{content.answer}</span></p>
    <div className="grid gap-3.5 min-[761px]:grid-cols-2">
      {content.cards?.map((card, i) => <section key={i} className={`min-w-0 rounded-[14px] border border-[#d6efe6] bg-[#f3fbf8] p-4 ${card.wide ? "min-[761px]:col-span-2" : ""}`}>
        <div className="mb-1 flex items-center gap-2.5 font-bold">
          <span aria-hidden="true" className="inline-grid size-7 shrink-0 place-items-center rounded-full bg-[#2fa37f] text-[15px] text-white">{i + 1}</span>
          <h3 data-cms-field={`cards.${i}.title`} className="m-0 text-[17px] leading-[1.3]">{card.title}</h3>
        </div>
        <p data-cms-field={`cards.${i}.description`} className="mb-2.5 text-lg leading-normal min-[761px]:ps-[38px]">{card.description}</p>
        <GuideArt card={card} index={i} />
        {card.repeatLabel && <p data-cms-field={`cards.${i}.repeatLabel`} className="mt-2 text-center text-[13px] leading-[1.8] font-bold text-[#2fa37f]">{card.repeatLabel}</p>}
        {card.link && /^#[\wÀ-ž%.-]+$/u.test(card.link) && <a data-cms-field={`cards.${i}.linkLabel`} href={card.link} className="inline-block rounded-[22px] bg-[#2fa37f] px-4 py-[9px] text-sm leading-[1.8] font-bold text-white! no-underline! hover:opacity-90 focus-visible:outline-2 min-[761px]:ms-[38px]">{card.linkLabel}</a>}
      </section>)}
    </div>
  </section>;
}
