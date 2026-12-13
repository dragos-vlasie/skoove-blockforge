import type { CSSProperties } from "react";

type ArticleExerciseContent = { title?: string; url?: string; width?: number; height?: number };

function exerciseUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.port || url.username || url.password || url.search || url.hash) return null;
    const valid =
      (url.hostname === "www.musictheory.net" && /^\/exercises\/[a-z][a-z-]+$/.test(url.pathname)) ||
      (url.hostname === "tonedear.com" && /^\/ear-training\/[a-z][a-z-]+$/.test(url.pathname)) ||
      (url.hostname === "pianoworld.com" && url.pathname === "/wp-content/plugins/vpc/embed/vpc.html");
    return valid ? url.href : null;
  } catch {
    return null;
  }
}

export default function ArticleExercise({ content }: { content: ArticleExerciseContent }) {
  const url = exerciseUrl(content.url || "");
  if (!url || !content.title) return null;
  const width = content.width && Number.isFinite(content.width) ? Math.min(1200, Math.max(240, content.width)) : null;
  const height = content.height && Number.isFinite(content.height) ? Math.min(1000, Math.max(280, content.height)) : 600;
  return <figure data-skoove-exercise className="not-prose mx-auto my-6 w-full max-w-[var(--exercise-width)]"
    style={{ "--exercise-width": width ? `${width}px` : "100%" } as CSSProperties}>
    <iframe data-cms-field="url" className="block w-full border-0" style={{ height }}
      src={url} title={content.title} loading="lazy" referrerPolicy="strict-origin-when-cross-origin"
      sandbox="allow-scripts allow-same-origin allow-forms" allow="autoplay" />
    <noscript><a href={url}>{content.title}</a></noscript>
  </figure>;
}
