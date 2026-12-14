"use client";

import { useEffect, useState } from "react";

export type Country = {
  c: string; f: string; rank: number | null; idx: number | null; rate: number; top: string; reason?: string;
  ni?: { name: string; pct: number | null; thin?: boolean } | null; mix: Record<string, number>;
};
type EditableCountry = Omit<Country, "ni" | "mix"> & {
  instrumentName?: string; instrumentShare?: number | null; instrumentThin?: boolean;
  mix: { name: string; value: number }[];
};
type TableRow = { key: string; cells: string[]; barWidth: number; ranked: boolean };
type EditableRow = Omit<TableRow, "cells"> & { cells: { text: string }[] };
type TableColumn = { title: string; note: string; numeric: boolean };
type StudyContent = {
  title?: string; description?: string; note?: string;
  explorer?: { label: string; countries: Country[]; statColumns: string[] };
  table?: { searchLabel: string; countLabel: string; columns: TableColumn[]; rows: TableRow[] };
  countryLabel?: string; countries?: EditableCountry[]; statColumns?: { label: string }[];
  searchLabel?: string; countLabel?: string; columns?: TableColumn[]; rows?: EditableRow[];
};

const translations: Record<string, { rank: string; unranked: string; instrument: string; share: string; missing: string; thin: string; empty: string }> = {
  en: { rank: "{rank} of 26", unranked: "Not ranked", instrument: "National instrument", share: "of the piano’s learning demand", missing: "Below Google’s reporting floor", thin: "Thin data", empty: "No country matches" },
  de: { rank: "{rank}. von 26", unranked: "Nicht gewertet", instrument: "Nationalinstrument", share: "der Nachfrage nach Klavierunterricht", missing: "Unterhalb der Meldeschwelle von Google", thin: "Dünne Datenlage", empty: "Kein Land gefunden" },
  es: { rank: "{rank} de 26", unranked: "Sin clasificar", instrument: "Instrumento nacional", share: "de la demanda de aprendizaje del piano", missing: "Por debajo del umbral de Google", thin: "Datos escasos", empty: "Ningún país coincide" },
  ja: { rank: "26か国中{rank}位", unranked: "ランキング対象外", instrument: "伝統楽器", share: "ピアノの学習需要", missing: "Googleの報告下限未満", thin: "データ不足", empty: "該当する国がありません" },
};

export default function SkooveStudy({ content }: { content: StudyContent & { locale?: string } }) {
  const [country, setCountry] = useState(0);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ index: number; direction: 1 | -1 }>();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const { locale = "en" } = content;
  const explorer = content.countries ? {
    label: content.countryLabel ?? "", statColumns: (content.statColumns ?? []).map(({ label }) => label),
    countries: content.countries.map((row): Country => ({ ...row,
      ni: row.instrumentName ? { name: row.instrumentName, pct: row.instrumentShare ?? null, thin: row.instrumentThin } : null,
      mix: Object.fromEntries(row.mix.map(({ name, value }) => [name, value])),
    })),
  } : content.explorer;
  const table = content.columns ? {
    searchLabel: content.searchLabel ?? "", countLabel: content.countLabel ?? "", columns: content.columns,
    rows: (content.rows ?? []).map((row) => ({ ...row, cells: row.cells.map(({ text }) => text) })),
  } : content.table;
  const selectedIndex = Math.min(country, Math.max((explorer?.countries.length ?? 1) - 1, 0));
  const selected = explorer?.countries[selectedIndex];
  const messages = translations[locale] ?? translations.en;
  const rows = table?.rows.map((row, sourceIndex) => ({ ...row, sourceIndex })).filter((row) => row.key.toLocaleLowerCase(locale).includes(query.trim().toLocaleLowerCase(locale))) ?? [];
  if (sort && table?.columns[sort.index]) {
    const { index, direction } = sort;
    const numeric = table?.columns[index].numeric;
    rows.sort((a, b) => {
      if (!numeric) return direction * (a.cells[index] ?? "").localeCompare(b.cells[index] ?? "", locale);
      const number = (text: string) => Number.parseFloat(text.replace(",", "."));
      const left = number(a.cells[index] ?? "");
      const right = number(b.cells[index] ?? "");
      if (Number.isNaN(left)) return Number.isNaN(right) ? 0 : 1;
      if (Number.isNaN(right)) return -1;
      return direction * (left - right);
    });
  }
  const setColumn = (index: number) => setSort({ index, direction: sort?.index === index && sort.direction === 1 ? -1 : 1 });
  const instrumentMix = selected ? Object.entries(selected.mix).sort((a, b) => b[1] - a[1]) : [];
  return <>
    {explorer && selected && <section className="my-8 text-[#103133]">
      <h2 data-cms-field="title" className="text-2xl font-bold">{content.title}</h2><p data-cms-field="description">{content.description}</p>
      <div className="mt-4 rounded-xl border border-[#dbe7e1] bg-[#f7faf8] p-4 sm:p-6">
        <label className="grid gap-1 font-bold"><span data-cms-field="countryLabel">{explorer.label}</span><select aria-label={explorer.label} disabled={!ready} className="w-full rounded border border-[#789a94] bg-white px-3 py-2" value={selectedIndex} onChange={(event) => setCountry(Number(event.target.value))}>
          {explorer.countries.map((row, index) => <option key={row.c} value={index}>{row.f} {row.c}</option>)}
        </select></label>
        <div className="mt-4 rounded-xl bg-white p-4" aria-live="polite">
          <h3 className="text-xl font-bold"><span data-cms-field={`countries.${selectedIndex}.c`}>{selected.f} {selected.c}</span> <small className="font-normal">{selected.rank ? messages.rank.replace("{rank}", String(selected.rank)) : [messages.unranked, selected.reason].filter(Boolean).join(" · ")}</small></h3>
          <dl className="my-3 grid gap-2 sm:grid-cols-3">
            {[selected.idx === null ? "–" : `${selected.idx.toFixed(1)}×`, selected.rate.toFixed(2), selected.top].map((value, index) => <div key={index}><dt data-cms-field={`statColumns.${index}.label`} className="text-sm">{explorer.statColumns[index]}</dt><dd data-cms-field={`countries.${selectedIndex}.${["idx", "rate", "top"][index]}`} className="m-0 font-bold">{value}</dd></div>)}
          </dl>
          <div className="grid gap-2">{instrumentMix.map(([name, value]) => <div key={name} className="grid grid-cols-[7rem_1fr_2.5rem] items-center gap-2 text-sm"><span>{name}</span><meter className="h-4 w-full accent-[#16785f]" min={0} max={instrumentMix[0][1] || 1} value={value} aria-label={name} /><span>{value}%</span></div>)}</div>
          {selected.ni && <p className="mt-4 text-sm">{messages.instrument} <strong>{selected.ni.name}</strong> · {selected.ni.pct ? `${selected.ni.pct}% ${messages.share}` : messages.missing}{selected.ni.thin ? ` (${messages.thin})` : ""}</p>}
        </div>
      </div>
    </section>}
    {table && <section className="my-8 text-[#103133]">
      <h2 data-cms-field="title" className="text-2xl font-bold">{content.title}</h2><p data-cms-field="description">{content.description}</p>
      <div className="my-4 flex flex-wrap items-center justify-between gap-3">
        <input data-cms-field="searchLabel" type="search" aria-label={table.searchLabel} placeholder={table.searchLabel} value={query} disabled={!ready} onChange={(event) => setQuery(event.target.value)} className="min-w-0 rounded border border-[#789a94] bg-white px-3 py-2" />
        <span data-cms-field="countLabel" aria-live="polite" className="text-sm">{table.countLabel.replace(/\d+/, String(rows.length))}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead className="bg-[#1e4b49] text-white"><tr>{table.columns.map((column, index) => <th key={column.title} scope="col" aria-sort={sort?.index === index ? (sort.direction === 1 ? "ascending" : "descending") : "none"}>
            <button type="button" className="w-full cursor-pointer px-3 py-2 text-left" onClick={() => setColumn(index)}><span data-cms-field={`columns.${index}.title`}>{column.title}</span>{column.note && <small data-cms-field={`columns.${index}.note`} className="block font-normal">{column.note}</small>}</button>
          </th>)}</tr></thead>
          <tbody>{rows.map((row) => <tr key={row.key} className={row.ranked ? "border-b border-[#dbe7e1]" : "border-b border-[#dbe7e1] text-[#52716d]"}>
            {table.columns.map((_, index) => <td key={index} className="px-3 py-2">{index === 1 && row.barWidth > 0 && <span aria-hidden="true" className="mb-1 block h-1 rounded bg-[#2ec39f]" style={{ width: `${row.barWidth}%` }} />}<span data-cms-field={`rows.${row.sourceIndex}.cells.${index}.text`}>{row.cells[index]}</span></td>)}
          </tr>)}
          {!rows.length && <tr><td className="px-3 py-4" colSpan={table.columns.length}>{messages.empty}</td></tr>}
          </tbody>
        </table>
      </div>
      {content.note && <p data-cms-field="note" className="mt-3 text-sm">{content.note}</p>}
    </section>}
  </>;
}
