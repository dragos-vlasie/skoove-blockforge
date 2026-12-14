"use client";

import { useState } from "react";

type Term = { term: string; definition: string; links?: { href: string; label: string }[] };
type Content = { searchLabel?: string; allLabel?: string; letters?: {letter: string; terms: Term[]}[] };

function Definition({ term }: { term: Term }) {
  const links = (term.links ?? []).filter(link => link.label && /^(?:https?:\/\/|\/(?!\/)|#.)/u.test(link.href));
  let remainder = term.definition;
  const trailing = [];
  const parts = [];
  for (const [index, link] of links.entries()) {
    const position = remainder.indexOf(link.label);
    const anchor = <a key={index} className="underline" href={link.href}>{link.label}</a>;
    if (position === -1) { trailing.push(" ", anchor); continue; }
    parts.push(remainder.slice(0, position), anchor);
    remainder = remainder.slice(position + link.label.length);
  }
  return <>{parts}{remainder}{trailing}</>;
}

export default function Glossary({ content }: { content: Content }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("");
  const needle = query.trim().toLocaleLowerCase();
  const letters = content.letters ?? [];
  const groups = letters.map((group, index) => ({ ...group, index, terms: group.terms.map((term, position) => ({ ...term, position })).filter(term => !needle || `${term.term} ${term.definition}`.toLocaleLowerCase().includes(needle)) }))
    .filter(group => (!active || group.letter === active) && group.terms.length > 0);
  return <section data-skoove-glossary className="not-prose my-6 text-[var(--site-text)]">
    <label className="block" data-cms-field="searchLabel">{content.searchLabel || "Search music terms"}
      <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} className="mt-1 block w-full rounded border border-slate-400 bg-white px-5 py-3 text-slate-900" />
    </label>
    <div aria-label="Letters" role="group" className="my-4 flex flex-wrap justify-center gap-1.5">
      {["", ...letters.map(group => group.letter)].map(letter => <button key={letter} type="button" className="rounded px-2 py-1 aria-pressed:underline aria-pressed:underline-offset-4 focus-visible:outline-2" aria-pressed={active === letter} onClick={() => setActive(letter)}>{letter || content.allLabel || "All"}</button>)}
    </div>
    {groups.map(group => <section key={group.letter} className="my-5" id={group.letter}>
      <h2 className="mb-4 bg-[var(--site-surface-soft)] px-4 py-3 text-lg font-bold">{group.letter}</h2>
      <dl>{group.terms.map(term => <div className="my-4 grid gap-2 sm:grid-cols-[minmax(7rem,1fr)_4fr]" key={term.position}>
        <dt className="font-semibold" data-cms-field={`letters.${group.index}.terms.${term.position}.term`}>{term.term}</dt>
        <dd data-cms-field={`letters.${group.index}.terms.${term.position}.definition`}><Definition term={term} /></dd>
      </div>)}</dl>
    </section>)}
    {groups.length === 0 && <p role="status">No matching terms.</p>}
  </section>;
}
