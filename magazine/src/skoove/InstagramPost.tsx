"use client";

import { useState } from "react";

type Content = { url?: string; caption?: string; attribution?: string; buttonLabel?: string; linkLabel?: string };

export default function InstagramPost({ content }: { content: Content }) {
  const [loaded, setLoaded] = useState(false);
  const url = /^https:\/\/(?:www\.)?instagram\.com\/(?:p|reel|tv)\/[\w-]+\/$/u.test(content.url ?? "") ? content.url : undefined;
  if (!url) return null;
  return <figure data-skoove-instagram className="not-prose mx-auto my-6 grid max-w-lg justify-items-center gap-3 rounded-lg border border-[var(--site-border)] bg-[var(--site-surface)] p-4 text-center">
    {loaded ? <iframe className="h-[32rem] w-full border-0" src={`${url}embed/captioned/`} title="Instagram post" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
      : <button type="button" className="min-h-11 rounded-lg bg-[var(--site-primary)] px-4 font-semibold text-[var(--site-on-primary)] focus-visible:outline-2 focus-visible:outline-offset-2" onClick={() => setLoaded(true)}>
        {content.buttonLabel || "Load Instagram post"}
      </button>}
    {content.caption && <p data-cms-field="caption" className="leading-relaxed">{content.caption}</p>}
    <figcaption className="grid gap-2 text-sm">
      {content.attribution && <span data-cms-field="attribution">{content.attribution}</span>}
      <a href={url} data-cms-field="linkLabel" className="underline underline-offset-2">{content.linkLabel || "View on Instagram"}</a>
    </figcaption>
  </figure>;
}
