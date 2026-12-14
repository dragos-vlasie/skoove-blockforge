import { interactiveEmbedUrl } from "./embedSource";

type Content = { url?: string; title?: string; height?: number; linkLabel?: string; showLink?: boolean };

export default function InteractiveEmbed({ content }: { content: Content }) {
  const url = interactiveEmbedUrl(content.url ?? "");
  const title = content.title || "Interactive tool";
  const height = typeof content.height === "number" ? Math.max(120, Math.min(2400, content.height)) : 440;
  const link = url && <a data-cms-field="linkLabel" href={url} className="inline-block pt-2 underline" target="_blank" rel="noopener noreferrer">{content.linkLabel || title}</a>;
  return <section className="not-prose my-4 w-full max-w-full" data-skoove-interactive-embed aria-label={title}>
    {url ? <>
      <iframe data-cms-field="url" src={url} title={title} loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" referrerPolicy="strict-origin-when-cross-origin" className="block w-full border-0" style={{ height }} />
      {content.showLink === false ? <noscript>{link}</noscript> : link}
    </> : <p className="rounded border p-4" data-cms-field="url">{title} is unavailable.</p>}
  </section>;
}
