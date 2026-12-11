"use client";

import { useState } from "react";

type Song = {
  id: string; genre: string; level: string; hands: string; title: string; meta: string; description: string;
  video: string; poster: string; videoLabel: string; instructions: (string | { text: string })[];
  tutorial?: { text: string; href: string }; tutorialText?: string; tutorialHref?: string;
};
type FinderContent = {
  title?: string; headingId?: string; moreLabel?: string; lessLabel?: string; resultsLabel?: string;
  groups?: { title: string; description: string; category: string; songs: Song[] }[];
  options?: { filter: string; value: string; label: string }[];
  tiles?: { value: string; label: string; count: string }[];
  cards?: { href: string; title: string; description: string; linkText: string }[];
};
const tileColours = ["bg-[#d7efe3]", "bg-[#dcecf9]", "bg-[#fbe6d6]", "bg-[#e8e0f6]"];

function SongVideo({ song, fieldPath }: { song: Song; fieldPath: string }) {
  const [playing, setPlaying] = useState(false);
  if (!/^[\w-]{11}$/.test(song.video)) return null;
  return <div className="relative mb-4 aspect-video w-full max-w-[480px] overflow-hidden rounded-xl bg-black">
    {playing ? <iframe className="absolute inset-0 h-full w-full border-0" title={song.videoLabel || song.title} src={`https://www.youtube-nocookie.com/embed/${song.video}?autoplay=1&rel=0`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
      : <button type="button" onClick={() => setPlaying(true)} aria-label={song.videoLabel || song.title} className="relative block h-full w-full cursor-pointer">
        {song.poster && <img data-cms-field={`${fieldPath}.poster`} src={song.poster} alt="" width={480} height={270} loading="lazy" className="h-full w-full object-cover" />}
        <span aria-hidden="true" className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-xl text-[#1f6f52]">▶</span>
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
  return <section aria-label={content.title} className="my-8 text-[#1f4b45]">
    <h2 data-cms-field="title" id={content.headingId} className="scroll-mt-24 text-3xl font-bold">{content.title}</h2>
    <div className="my-5 grid grid-cols-2 gap-3 md:grid-cols-4">
      {content.tiles?.map((tile, index) => <button key={tile.value} className={`cursor-pointer rounded-xl p-3 text-left ${tileColours[index % tileColours.length]}`} type="button" aria-pressed={filters.style === tile.value} onClick={() => setFilter("style", tile.value)}>
        <strong data-cms-field={`tiles.${index}.label`} className="block">{tile.label}</strong><span data-cms-field={`tiles.${index}.count`} className="text-sm">{tile.count}</span>
      </button>)}
    </div>
    <div className="my-5 flex flex-wrap gap-3">{[...new Set(options.map((option) => option.filter))].map((filter) => <div key={filter} className="flex flex-wrap items-center gap-2">
      <strong className="capitalize">{filter}</strong>
      {options.map((option, index) => ({ ...option, index })).filter((option) => option.filter === filter).map((option) => {
        const active = (filters[filter] || "All") === option.value;
        return <button data-cms-field={`options.${option.index}.label`} key={option.value} type="button" aria-pressed={active} onClick={() => setFilter(filter, option.value)} className={`cursor-pointer rounded-full border border-[#a5c4ba] px-3 py-1 text-sm font-bold ${active ? "bg-[#1f6f52] text-white" : "bg-white hover:bg-[#edf5f0]"}`}>{option.label}</button>;
      })}
    </div>)}</div>
    <p data-cms-field="resultsLabel" aria-live="polite" className="mb-3 text-sm">{resultsLabel}</p>
    <div className="grid gap-2 md:grid-cols-2">
      {cards.slice(0, expanded || hasFilters ? cards.length : 8).map((card) => <a key={card.href} href={card.href} className="flex items-center justify-between gap-2 rounded-xl border border-[#dbe7e1] bg-[#f7faf8] p-3 text-inherit no-underline hover:border-[#1f6f52]">
        <span><strong data-cms-field={`${card.fieldPath}.title`} className="block">{card.title}</strong><small data-cms-field={`${card.fieldPath}.description`}>{card.description}</small></span><span data-cms-field={`${card.fieldPath}.linkText`} className="shrink-0 text-sm font-bold">{card.linkText}</span>
      </a>)}
    </div>
    {cards.length > 8 && !hasFilters && <button data-cms-field={expanded ? "lessLabel" : "moreLabel"} className="my-4 cursor-pointer rounded-lg border border-[#1f6f52] px-4 py-2 font-bold" type="button" onClick={() => setExpanded(!expanded)}>{expanded ? content.lessLabel || "Show fewer songs" : content.moreLabel || "Show all songs"}</button>}
    {selected.filter((group) => group.songs.length).map((group) => <section key={group.category} className="mt-8">
      <h2 data-cms-field={`${group.fieldPath}.title`} className="text-2xl font-bold">{group.title}</h2><p data-cms-field={`${group.fieldPath}.description`}>{group.description}</p>
      {group.songs.map((song) => {
        const path = `${group.fieldPath}.songs.${song.sourceIndex}`;
        const tutorialHref = song.tutorialHref ?? song.tutorial?.href;
        const tutorialText = song.tutorialText ?? song.tutorial?.text;
        return <section key={song.id || song.sourceIndex} id={song.id} className="my-5 scroll-mt-24 rounded-xl border border-[#dbe7e1] p-4 sm:p-5">
        <h3 data-cms-field={`${path}.title`} className="text-xl font-bold">{song.title}</h3>
        <p data-cms-field={`${path}.meta`} className="mt-2 text-sm">{song.meta}</p><p data-cms-field={`${path}.description`} className="my-3">{song.description}</p>
        <div className="rounded-xl border border-[#dbe7e1] bg-[#f2f6f3] p-4">
          <SongVideo song={song} fieldPath={path} />
          {song.instructions.map((instruction, index) => <p data-cms-field={`${path}.instructions.${index}.text`} key={index} className="my-2">{typeof instruction === "string" ? instruction : instruction.text}</p>)}
          {tutorialHref && <a data-cms-field={`${path}.tutorialText`} className="mt-2 inline-block rounded-lg border-2 border-[#1f6f52] bg-white px-4 py-2 font-bold text-inherit no-underline" href={tutorialHref}>{tutorialText}</a>}
        </div>
      </section>})}
    </section>)}
  </section>;
}
