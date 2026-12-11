export default function SkoovePaperform({ content }: { content: { title: string; formSlug: string; available: boolean; unavailableText?: string } }) {
  const formUrl = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(content.formSlug) ? `https://${content.formSlug}.paperform.co/` : "";
  return <section className="mx-auto w-full max-w-[46rem] px-5 py-12">
    <h1 data-cms-field="title" className="mb-6 text-3xl font-bold">{content.title}</h1>
    {content.available && formUrl
      ? <iframe src={`${formUrl}?embed=1&inline=1`} title={content.title} loading="lazy" className="min-h-[40rem] w-full border-0" />
      : <p data-cms-field="unavailableText">{content.unavailableText ?? "The contact form is currently unavailable."}</p>}
  </section>;
}
