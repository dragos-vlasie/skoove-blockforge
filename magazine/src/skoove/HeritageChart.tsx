type Country = { country: string; flag?: string; instrument: string; percent: number | null; note?: string; image?: string; pianoQueries?: number; instrumentQueries?: number; candidates?: { name: string; queries: number; tied?: boolean }[] };
type Content = { title?: string; description?: string; method?: string; credit?: string; rows?: Country[] };

export default function HeritageChart({ content }: { content: Content }) {
  return <figure data-skoove-heritage-chart className="not-prose my-6 rounded-xl border border-slate-200 bg-white p-4 text-slate-900 sm:p-6">
    <h2 className="text-xl font-bold" data-cms-field="title">{content.title}</h2>
    {content.description && <p className="my-2 text-sm text-slate-700" data-cms-field="description">{content.description}</p>}
    <div className="mt-5 grid gap-2">
      {content.rows?.map((row, index) => <details key={index} className="group rounded border border-transparent open:border-slate-200 open:bg-slate-50">
        <summary className="grid cursor-pointer grid-cols-[minmax(7rem,1fr)_2fr_3rem] items-center gap-2 rounded p-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-2" data-cms-field={`rows.${index}.country`}>
          <span>{row.flag} {row.country}</span>
          <span className="min-w-0 rounded bg-slate-100" aria-label={row.instrument}><span className={`block min-h-5 rounded ${Number(row.percent) >= 50 ? "bg-red-600" : "bg-emerald-600"}`} style={{ width: `${Math.min(100, Math.max(0, Number(row.percent) || 0))}%` }} /></span>
          <span className="text-right tabular-nums">{row.percent == null ? "—" : `${row.percent}%`}</span>
        </summary>
        <div className="grid gap-1 px-2 py-2 text-sm sm:px-4">
          <p className="font-semibold">{row.instrument} {row.instrumentQueries != null && `· ${row.instrumentQueries.toLocaleString()} / ${row.pianoQueries?.toLocaleString() ?? "—"}`}</p>
          {row.note && <p>{row.note}</p>}
          {row.image && <img alt={row.instrument} src={row.image} loading="lazy" className="w-28 rounded" />}
          {row.candidates?.length ? <ul className="list-disc ps-4">{row.candidates.map((candidate, candidateIndex) => <li key={candidateIndex}>{candidate.name} · {candidate.queries?.toLocaleString() ?? "—"}{candidate.tied ? " *" : ""}</li>)}</ul> : null}
        </div>
      </details>)}
    </div>
    {content.method && <p className="mt-5 whitespace-pre-line text-sm text-slate-700" data-cms-field="method">{content.method}</p>}
    {content.credit && <figcaption className="mt-3 text-xs text-slate-700" data-cms-field="credit">{content.credit}</figcaption>}
  </figure>;
}
