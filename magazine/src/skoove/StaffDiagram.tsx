type Note = { note: string; highlight?: boolean };

export default function StaffDiagram({ content }: { content: { caption?: string; notes?: Note[]; labels?: {label: string}[] } }) {
  return <figure data-skoove-staff className="not-prose my-4 rounded-lg border border-slate-200 bg-white p-3 text-slate-900">
    <div className="relative mx-auto h-28 max-w-xl" aria-label={content.notes?.map(item => item.note).join(" ")} role="img">
      {[24,36,48,60,72].map(top => <div key={top} className="absolute inset-x-0 border-b border-slate-500" style={{ top }} />)}
      <span className="absolute bottom-5 left-1 text-[4rem] leading-none" aria-hidden="true">𝄞</span>
      <div className="absolute inset-0 mx-10 flex justify-between" aria-hidden="true">
        {content.notes?.map((item, index) => <span key={index} className={`relative size-3 -rotate-12 rounded-full ${item.highlight ? "bg-emerald-700" : "bg-slate-800"}`} style={{ top: 82 - index * 6 }} />)}
      </div>
    </div>
    <div className="mx-auto flex max-w-xl" aria-hidden="true">
      {content.notes?.map((item, index) => <span key={index} className={`min-w-0 flex-1 rounded-b border border-slate-300 pt-5 text-center text-xs ${item.highlight ? "bg-emerald-300" : "bg-white"}`}>{item.note}</span>)}
    </div>
    <div className="mt-1 flex justify-evenly text-sm">{content.labels?.map((item, index) => <span key={index}>{item.label}</span>)}</div>
    {content.caption && <figcaption className="mt-2 text-sm" data-cms-field="caption">{content.caption}</figcaption>}
  </figure>;
}
