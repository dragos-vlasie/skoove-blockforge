type Key = { left: number; width: number; height: number; colour: string; label?: string; accidental?: boolean };

export default function KeyboardDiagram({ content }: { content: { width?: number; height?: number; label?: string; keys?: Key[] } }) {
  const height = Math.round(Math.max(65, Math.min(185, content.height || 120)));
  const width = Math.round(Math.max(100, Math.min(680, content.width || 480)));
  return <figure data-skoove-keyboard className="not-prose relative my-3 w-full" style={{ height, maxWidth: width }} aria-label={content.label || "Piano keys"}>
    {content.keys?.map((key, index) => <span key={index} data-cms-field={`keys.${index}.label`} className={`absolute top-0 flex items-end justify-center whitespace-pre-line rounded-b border border-slate-400 px-px pb-1 text-center text-xs font-semibold ${key.accidental ? "z-10 text-white" : "text-slate-900"}`}
      style={{ left: `${key.left}%`, width: `${key.width}%`, height: key.height, backgroundColor: /^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(key.colour) ? key.colour : key.accidental ? "#1f1f1f" : "#ffffff" }}>{key.label}</span>)}
  </figure>;
}
