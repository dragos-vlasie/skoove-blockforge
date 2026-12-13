"use client";

import { ResponsiveImage } from "@blox-cms/sdk/image";
import { useState } from "react";

type YouTubeContent = {
  videoId?: string;
  title?: string;
  playLabel?: string;
  poster?: string;
  posterAlt?: string;
  posterWidth?: number;
  posterHeight?: number;
  lead?: boolean;
};

export default function SkooveYouTubePoster({ content }: { content: YouTubeContent }) {
  const [playing, setPlaying] = useState(false);
  const { videoId, title, playLabel, poster, posterAlt, posterWidth, posterHeight, lead } = content;
  if (!videoId || !/^[\w-]{11}$/.test(videoId)) return null;
  const label = title || "YouTube video";

  return <figure data-skoove-youtube={videoId} data-skoove-youtube-lead={lead || undefined} className="not-prose my-6 min-w-0">
    <div className={`relative isolate aspect-video w-full overflow-hidden bg-[#0e4648] ${lead ? "" : "rounded-lg"}`}>
      {playing ? <iframe
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
        title={label}
        className="absolute inset-0 size-full border-0"
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      /> : <form action="https://www.youtube.com/watch" method="get" className="absolute inset-0"
        onSubmit={event => {
          event.preventDefault();
          setPlaying(true);
        }}
      >
        <button type="submit" name="v" value={videoId} aria-label={playLabel ? `${playLabel} ${label}` : label}
          className="absolute inset-0 flex size-full cursor-pointer flex-col items-center justify-center gap-2.5 p-4 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white min-[545px]:flex-row min-[545px]:gap-3.5">
          {poster && <ResponsiveImage data-cms-field="poster" src={poster} alt={posterAlt ?? ""} width={posterWidth || undefined} height={posterHeight || undefined}
            sizes={lead ? "(min-width: 922px) 680px, 100vw" : "(min-width: 1280px) 930px, 100vw"} loading={lead ? "eager" : "lazy"} fetchPriority={lead ? "high" : undefined}
            decoding="async" className="absolute inset-0 size-full object-cover opacity-[.72]" />}
          <span aria-hidden="true" className="relative grid h-[50px] w-[72px] shrink-0 place-items-center rounded-[10px] bg-[#2ec39f] text-xl text-white shadow-[0_4px_18px_#0004]">▶</span>
          <span data-cms-field="title" className="relative max-w-[520px] text-center text-lg leading-snug font-bold text-white text-shadow-[0_1px_4px_#000c] min-[545px]:max-w-[70%] min-[545px]:text-start">{label}</span>
        </button>
      </form>}
    </div>
  </figure>;
}
