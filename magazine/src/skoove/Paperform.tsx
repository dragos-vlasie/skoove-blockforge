export default function SkoovePaperform({ content }: { content: { title: string; formSlug: string; available: boolean; showHeading?: boolean; unavailableText?: string } }) {
  const formUrl = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(content.formSlug) ? `https://${content.formSlug}.paperform.co/` : "";
  return <section data-skoove-paperform className="not-prose mx-auto my-6 w-full max-w-[46rem]" aria-label={content.title || "Paperform"}>
    {content.showHeading !== false && <h2 data-cms-field="title" className="mb-4 text-2xl font-bold">{content.title}</h2>}
    {content.available && formUrl
      ? <iframe data-cms-field="formSlug" src={`${formUrl}?embed=1&inline=1`} title={content.title} loading="lazy" className="min-h-[40rem] w-full border-0" />
      : <p className="rounded border border-[var(--site-border)] bg-[var(--site-surface-soft)] p-4" data-cms-field="unavailableText">{content.unavailableText || "This form is currently unavailable."}</p>}
  </section>;
}
