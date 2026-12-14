import { ResponsiveImage } from "@blox-cms/sdk/image";

type Content = { videoId?: string; url?: string; title?: string; aspectRatio?: string; provider?: string; poster?: string; lead?: boolean; priorityPoster?: boolean };

function safePoster(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value, "https://www.skoove.com");
    return url.protocol === "https:" && /^(?:www\.skoove\.com|[^.]+\.vimeocdn\.com|i\.ytimg\.com)$/u.test(url.hostname) ? url.href : undefined;
  } catch { return undefined; }
}

export default function YouTubePoster({ content }: { content: Content }) {
  const id = content.videoId ?? "";
  const vimeo = content.provider === "vimeo";
  const title = content.title || (vimeo ? "Vimeo video" : "YouTube video");
  const match = content.aspectRatio?.match(/^(\d{1,5}):(\d{1,5})$/);
  const aspectRatio = match && Number(match[1]) && Number(match[2]) ? `${match[1]} / ${match[2]}` : "16 / 9";
  if (!(vimeo ? /^\d{5,14}$/ : /^[\w-]{11}$/).test(id)) return <p data-cms-field="videoId">{title} is unavailable.</p>;
  const player = vimeo ? `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1` : `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
  const sourceLink = vimeo ? `https://vimeo.com/${id}` : `https://www.youtube.com/watch?v=${id}`;
  const poster = safePoster(content.poster) || (!vimeo ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined);
  const priority = content.lead || content.priorityPoster;
  return <figure className={`not-prose relative w-full overflow-hidden bg-[#0b2224] text-white ${content.lead ? "mx-auto mt-5 mb-3 max-w-[680px]" : "my-4"}`}
    style={{ aspectRatio }} data-skoove-youtube={!vimeo ? "" : undefined} data-skoove-vimeo={vimeo ? "" : undefined}
    data-blox-native-embed={JSON.stringify({ src: player, title, allow: "autoplay; encrypted-media; picture-in-picture",
      allowFullScreen: true, referrerPolicy: "strict-origin-when-cross-origin" })} data-blox-embed-on-click="">
    <a data-cms-field="title" data-blox-load-embed href={sourceLink} className="absolute inset-0 flex size-full cursor-pointer flex-col items-center justify-center gap-2 p-4 text-center text-white! no-underline! focus-visible:outline-2 focus-visible:-outline-offset-2" aria-label={`Play ${title}`}>
      {poster && <ResponsiveImage src={poster} alt="" decoding="async" loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined}
        sizes={content.lead ? "(max-width: 680px) 100vw, 680px" : "(max-width: 810px) 100vw, 810px"} className="absolute inset-0 size-full object-cover" />}
      {poster && <span className="absolute inset-0 bg-[#103133]/30" />}
      <span aria-hidden="true" className="relative grid h-12 w-[72px] place-items-center rounded-xl bg-[#27b99e] text-xl">▶</span>
      <span className="relative max-w-[19rem] text-lg leading-snug font-semibold text-shadow-md">{title}</span>
    </a>
  </figure>;
}
