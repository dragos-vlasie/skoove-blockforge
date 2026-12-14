const toolHosts = new Set([
  "www.autopiano.cn", "autopiano.cn", "pianoworld.com", "www.pianoworld.com",
  "skoove-tools.vercel.app", "skoove-next-tools.vercel.app", "musiclab.chromeexperiments.com", "www.musictheory.net",
  "tonedear.com", "www.onlinemetronome.app", "www.datapulseresearch.com", "www.pollsify.com",
  "pianolit.com", "open.spotify.com", "giphy.com",
]);

export function interactiveEmbedUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password && !url.port && toolHosts.has(url.hostname)) return url.href;
  } catch { /* Invalid source. */ }
  return "";
}

export function magazineVideoUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password && !url.port
        && (url.hostname === "skoove-assets.skoove.com" || url.hostname === "www.skoove.com")
        && /\.(webm|mp4)$/i.test(url.pathname)) return url.href;
  } catch { /* Invalid source. */ }
  return "";
}
