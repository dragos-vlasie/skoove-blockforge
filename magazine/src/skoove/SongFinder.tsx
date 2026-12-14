"use client";

import { Fragment, useState } from "react";
import Promotion, { type PromotionContent } from "./Promotion";

type Song = {
  id: string; genre: string; level: string; hands: string; title: string; meta: string; description: string;
  video: string; poster: string; videoLabel: string; instructions: (string | { text: string; label?: string; kind?: string })[];
  tutorial?: { text: string; href: string }; tutorialText?: string; tutorialHref?: string;
};
type FinderContent = {
  title?: string; headingId?: string; moreLabel?: string; lessLabel?: string; resultsLabel?: string;
  groups?: { title: string; description: string; category: string; songs: Song[] }[];
  options?: { filter: string; value: string; label: string }[];
  tiles?: { value: string; label: string; count: string }[];
  cards?: { href: string; title: string; description: string; linkText: string }[];
  interludes?: (PromotionContent & { afterGroup: string })[];
};
const tileColours = ["bg-[#d7efe3]", "bg-[#dcecf9]", "bg-[#fbe6d6]", "bg-[#e8e0f6]"];

function SongVideo({ song, fieldPath }: { song: Song; fieldPath: string }) {
  const [playing, setPlaying] = useState(false);
  if (!/^[\w-]{11}$/.test(song.video)) return null;
  return <div className="relative aspect-video w-full overflow-hidden rounded-[14px] bg-black">
    {playing ? <iframe className="absolute inset-0 h-full w-full border-0" title={song.videoLabel || song.title} src={`https://www.youtube-nocookie.com/embed/${song.video}?autoplay=1&rel=0`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
      : <button type="button" onClick={() => setPlaying(true)} aria-label={song.videoLabel || song.title} className="relative block h-full w-full cursor-pointer">
        {song.poster && <img data-cms-field={`${fieldPath}.poster`} src={song.poster} alt="" width={480} height={270} loading="lazy" className="h-full w-full object-cover" />}
        <span aria-hidden="true" className="absolute left-1/2 top-1/2 grid size-[60px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-2xl text-[#1f6f52]">▶</span>
      </button>}
  </div>;
}

export default function SkooveSongFinder({ content }: { content: FinderContent }) {
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [expanded, setExpanded] = useState(false);
  const options = content.options ?? [];
  const matches = (song: Song) => (!filters.style || filters.style === "All" || filters.style === song.genre)
    && (!filters.level || filters.level === "All" || filters.level === song.level)
    && (!filters.hands || filters.hands === "All" || filters.hands === song.hands);
  const selected = (content.groups ?? []).map((group, index) => ({ ...group, fieldPath: `groups.${index}`,
    songs: group.songs.map((song, index) => ({ ...song, sourceIndex: index })).filter(matches) }));
  const hasFilters = Object.values(filters).some((value) => value !== "All");
  const totalSongs = (content.cards ?? []).length;
  const ids = new Set(selected.flatMap((group) => group.songs.map((song) => `#${song.id}`)));
  const cards = (content.cards ?? []).map((card, index) => ({ ...card, fieldPath: `cards.${index}` })).filter((card) => ids.has(card.href));
  const resultsLabel = (content.resultsLabel ?? "Showing {visible} of {total} songs, beginner songs first, easiest first.")
    .replace("{visible}", String(cards.length)).replace("{total}", String(totalSongs));
  const setFilter = (filter: string, value: string) => setFilters((current) => ({ ...current, [filter]: value }));
  return <section aria-label={content.title} className="not-prose my-8 text-[#16302c] max-[921px]:px-[15px]">
    <h2 data-cms-field="title" id={content.headingId} className="mt-5 mb-5 scroll-mt-24 py-[7px] text-[25px] leading-[1.6] font-bold md:text-[28px]">{content.title}</h2>
    <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
      {content.tiles?.map((tile, index) => <button key={tile.value} className={`min-h-[101px] cursor-pointer rounded-xl border-2 border-transparent p-4 text-left leading-[1.8] aria-pressed:border-[#16302c] ${tileColours[index % tileColours.length]}`} type="button" aria-pressed={filters.style === tile.value} onClick={() => setFilter("style", tile.value)}>
        <strong data-cms-field={`tiles.${index}.label`} className="block text-base">{tile.label}</strong><span data-cms-field={`tiles.${index}.count`} className="text-[13px]">{tile.count}</span>
      </button>)}
    </div>
    <div className="mb-2 flex flex-wrap gap-3 md:gap-[22px]">{[...new Set(options.map((option) => option.filter))].map((filter) => <div key={filter} className="flex flex-wrap items-center gap-1.5">
      <strong className="text-sm capitalize">{filter}:</strong>
      {options.map((option, index) => ({ ...option, index })).filter((option) => option.filter === filter).map((option) => {
        const active = (filters[filter] || "All") === option.value;
        return <button data-cms-field={`options.${option.index}.label`} key={option.value} type="button" aria-pressed={active} onClick={() => setFilter(filter, option.value)} className={`cursor-pointer rounded-[16px] border border-[#cfe2da] px-3.5 py-1.5 text-[13px] leading-[1.8] ${active ? "border-[#1f4b45] bg-[#1f4b45] font-bold text-white" : "bg-white hover:bg-[#edf5f0]"}`}>{option.label}</button>;
      })}
    </div>)}</div>
    <p data-cms-field="resultsLabel" aria-live="polite" className="mb-3 text-sm">{resultsLabel}</p>
    <div className="grid gap-2 md:grid-cols-2">
      {cards.slice(0, expanded || hasFilters ? cards.length : 8).map((card) => <a key={card.href} href={card.href} className="flex min-h-[86px] items-center justify-between gap-2.5 rounded-[10px] border border-[#d6e6df] bg-white px-3.5 py-[11px] leading-[1.8] text-inherit no-underline hover:border-[#1f6f52]">
        <span><strong data-cms-field={`${card.fieldPath}.title`} className="block text-base">{card.title}</strong><small data-cms-field={`${card.fieldPath}.description`} className="text-xs font-bold text-[#2f8f6b]">{card.description}</small></span><span data-cms-field={`${card.fieldPath}.linkText`} className="shrink-0 text-[13px] font-bold text-[#2f8f6b]">{card.linkText}</span>
      </a>)}
    </div>
    {cards.length > 8 && !hasFilters && <button data-cms-field={expanded ? "lessLabel" : "moreLabel"} className="my-4 cursor-pointer rounded-lg border border-[#1f6f52] px-4 py-2 font-bold" type="button" onClick={() => setExpanded(!expanded)}>{expanded ? content.lessLabel || "Show fewer songs" : content.moreLabel || "Show all songs"}</button>}
    {selected.map((group) => <Fragment key={group.category}>{group.songs.length > 0 && <section className="mt-8">
      <h2 data-cms-field={`${group.fieldPath}.title`} className="mb-3 text-[25px] leading-[1.6] font-bold md:text-[28px]">{group.title}</h2><p data-cms-field={`${group.fieldPath}.description`} className="mb-4 text-lg leading-normal">{group.description}</p>
      {group.songs.map((song) => {
        const path = `${group.fieldPath}.songs.${song.sourceIndex}`;
        const tutorialHref = song.tutorialHref ?? song.tutorial?.href;
        const tutorialText = song.tutorialText ?? song.tutorial?.text;
        const hasVideo = /^[\w-]{11}$/.test(song.video);
        return <section key={song.id || song.sourceIndex} id={song.id} className="mb-[38px] scroll-mt-[90px]">
        <h3 data-cms-field={`${path}.title`} className="mt-2.5 mb-[5px] pt-2.5 text-xl leading-[1.6] font-bold md:text-[25px]">{song.title}</h3>
        <p data-cms-field={`${path}.meta`} className="mb-3 text-base leading-[1.6]">{song.meta}</p><p data-cms-field={`${path}.description`} className="mb-3 text-lg leading-normal">{song.description}</p>
        <div className={`rounded-[14px] border border-[#dbe7e1] bg-[#f2f6f3] p-4 ${hasVideo ? "grid items-start gap-5 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" : ""}`}>
          <SongVideo song={song} fieldPath={path} />
          <div className="min-w-0">
            {song.instructions.map((instruction, index) => {
              const info = typeof instruction === "string" ? { text: instruction } : instruction;
              const field = `${path}.instructions.${index}`;
              if (info.kind === "notes" || info.kind === "practice") return <p key={index} className="my-2.5 rounded-md border-s-[5px] border-[#2ec39f] bg-white px-3.5 py-2.5">
                <strong data-cms-field={`${field}.label`} className="block text-xs leading-[1.8] tracking-[1.5px] text-[#2f8f6b]">{info.label}</strong>
                <span data-cms-field={`${field}.text`} className={info.kind === "notes" ? "text-[17px] leading-[1.8] font-bold tracking-[1.5px]" : "text-sm leading-[1.8] text-[#3d5a54]"}>{info.text}</span>
              </p>;
              if (info.kind === "heading") return <strong data-cms-field={`${field}.text`} key={index} className="mb-2.5 block text-[13px] leading-[1.8] font-extrabold tracking-[1.5px] text-[#2f8f6b]">{info.text}</strong>;
              return <p data-cms-field={`${field}.text`} key={index} className="mb-1.5 text-base leading-[1.5]">{info.text}</p>;
            })}
            {tutorialHref && <a data-cms-field={`${path}.tutorialText`} className="mt-3 inline-block rounded-lg border-2 border-[#2f8f6b] bg-white px-4 py-[9px] text-[15px] font-bold text-inherit no-underline" href={tutorialHref}>{tutorialText}</a>}
          </div>
        </div>
      </section>})}
    </section>}
      {content.interludes?.map((promo, index) => promo.afterGroup === group.category &&
        <div key={index} className="max-[544px]:-mx-[15px]"><Promotion block={{ type: "CUSTOM:SKOOVE_ARTICLE_BANNER" }} content={promo} fieldPrefix={`interludes.${index}.`} /></div>)}
    </Fragment>)}
  </section>;
}
