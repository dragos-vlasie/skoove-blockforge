import { createHash } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";

const manifest = JSON.parse(await readFile(new URL("../content/published-manifest.json", import.meta.url), "utf8"));
const target = new URL("../content/published.json.gz", import.meta.url);
const verify = (bytes) => bytes.length === manifest.bytes && createHash("sha256").update(bytes).digest("hex") === manifest.sha256;
const cached = await readFile(target).catch(error => {
  if (error.code !== "ENOENT") throw error;
  return undefined;
});
if (!cached || !verify(cached)) {
  const location = process.env.SKOOVE_BUILD_SNAPSHOT_URL;
  if (!location) throw new Error("The verified Skoove published snapshot is unavailable to this build.");
  const url = new URL(location);
  const object = `/blockforge-media-backup/skoove-client/main/releases/${manifest.releaseId}.json.gz`;
  if (url.protocol !== "https:" || !/^[a-f0-9]{32}\.r2\.cloudflarestorage\.com$/.test(url.hostname) ||
    url.port || url.username || url.password || url.pathname !== object || url.hash) {
    throw new Error("The Skoove build snapshot URL does not match the reviewed private storage object.");
  }
  let response;
  try {
    response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(60000) });
  } catch {
    throw new Error("Could not retrieve the private Skoove build snapshot.");
  }
  if (!response.ok || Number(response.headers.get("content-length")) !== manifest.bytes || !response.body) {
    throw new Error(`The private Skoove snapshot response is invalid (HTTP ${response.status}).`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!verify(bytes)) throw new Error("The Skoove build snapshot checksum does not match the reviewed release.");
  const temporary = new URL("published.json.gz.tmp", target);
  await writeFile(temporary, bytes, { mode: 0o600 });
  await rename(temporary, target);
}
