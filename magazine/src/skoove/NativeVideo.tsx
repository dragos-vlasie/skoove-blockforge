import { magazineVideoUrl } from "./embedSource";

type Content = { url?: string; title?: string; width?: number; height?: number; loop?: boolean; muted?: boolean; linkHref?: string; linkLabel?: string };

export default function NativeVideo({ content }: { content: Content }) {
  const url = magazineVideoUrl(content.url ?? "");
  const title = content.title || "Video";
  const link = /^(?:https:\/\/[^\s]+|\/(?!\/)[^\s]*)$/i.test(content.linkHref ?? "") ? content.linkHref : "";
  if (!url) return <p data-cms-field="url">{title} is unavailable.</p>;
  return <figure className="not-prose my-4" data-skoove-native-video>
    <video data-cms-field="url" className="block h-auto max-w-full" src={url} aria-label={title} width={content.width} height={content.height} controls playsInline preload="none" loop={content.loop} muted={content.muted} />
    {link && <a className="mt-2 inline-block underline" data-cms-field="linkLabel" href={link}>{content.linkLabel || "Open source"}</a>}
  </figure>;
}
