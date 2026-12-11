"use client";

import { useEffect, useRef, useState } from "react";

const origin = "https://datawrapper.dwcdn.net";
const chartUrl = /^https:\/\/datawrapper\.dwcdn\.net\/([A-Za-z0-9]+)(?:\/\d+)?\/?(?:\?dark=false)?$/;

export default function SkooveChart({ content }: { content: { title: string; src: string; height: number; description?: string } }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(content.height);
  const [ready, setReady] = useState(false);
  const id = content.src?.match(chartUrl)?.[1];
  useEffect(() => {
    if (!id) return;
    const resize = (event: MessageEvent) => {
      if (event.origin !== origin || event.source !== frame.current?.contentWindow) return;
      const sizes = event.data?.["datawrapper-height"];
      const next = sizes?.[id] ?? (sizes && typeof sizes === "object" ? Object.values(sizes)[0] : undefined);
      if (typeof next === "number" && Number.isFinite(next) && next >= 120 && next <= 4000) setHeight(Math.ceil(next));
    };
    window.addEventListener("message", resize);
    setReady(true);
    return () => window.removeEventListener("message", resize);
  }, [id]);
  if (!id) return null;
  return <figure className="mx-0 my-6">
    <iframe ref={frame} src={ready ? content.src : undefined} title={content.title} aria-label={content.description} height={height} loading="lazy" className="block w-full border-0" />
    <noscript><a href={content.src}>{content.title}</a></noscript>
  </figure>;
}
