import { createHash } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";

const manifest = JSON.parse(await readFile(new URL("../content/published-manifest.json", import.meta.url), "utf8"));
if (!/^[a-zA-Z0-9_-]{1,512}$/.test(manifest.releaseId) || !/^[a-f0-9]{64}$/.test(manifest.sha256) ||
  !Number.isSafeInteger(manifest.bytes) || manifest.bytes < 1 || manifest.bytes > 32 * 1024 * 1024) {
  throw new Error("Invalid Skoove published snapshot manifest.");
}
const target = new URL("../content/published.json.gz", import.meta.url);
const verify = (bytes) => bytes.length === manifest.bytes && createHash("sha256").update(bytes).digest("hex") === manifest.sha256;
const cached = await readFile(target).catch(error => {
  if (error.code !== "ENOENT") throw error;
  return undefined;
});
if (!cached || !verify(cached)) {
  const headers = {};
  const blobOrigin = process.env.SKOOVE_BUILD_SNAPSHOT_BLOB_ORIGIN;
  const object = `/skoove-client/main/releases/${manifest.releaseId}.json.gz`;
  let url;
  if (blobOrigin) {
    const origin = new URL(blobOrigin);
    if (origin.origin !== blobOrigin || origin.protocol !== "https:" ||
      !/^[a-z0-9_-]+\.private\.blob\.vercel-storage\.com$/.test(origin.hostname) || origin.port) {
      throw new Error("The Skoove snapshot store must be a private Vercel Blob origin.");
    }
    const token = process.env.VERCEL_OIDC_TOKEN;
    if (!token) throw new Error("This build has no Vercel identity for the private snapshot store.");
    url = new URL(object, origin);
    headers.authorization = `Bearer ${token}`;
  } else {
    const location = process.env.SKOOVE_BUILD_SNAPSHOT_URL;
    if (!location) throw new Error("The verified Skoove published snapshot is unavailable to this build.");
    url = new URL(location);
    if (url.protocol !== "https:" || !/^[a-f0-9]{32}\.r2\.cloudflarestorage\.com$/.test(url.hostname) ||
      url.port || url.username || url.password || url.pathname !== "/blockforge-media-backup" + object || url.hash) {
      throw new Error("The Skoove build snapshot URL does not match the reviewed private storage object.");
    }
  }
  let response;
  try {
    response = await fetch(url, { headers, redirect: "error", signal: AbortSignal.timeout(60000) });
  } catch {
    throw new Error("Could not retrieve the private Skoove build snapshot.");
  }
  const length = response.headers.get("content-length");
  if (!response.ok || (length !== null && Number(length) !== manifest.bytes) || !response.body) {
    throw new Error(`The private Skoove snapshot response is invalid (HTTP ${response.status}).`);
  }
  const chunks = [];
  let received = 0;
  try {
    for await (const chunk of response.body) {
      received += chunk.length;
      if (received > manifest.bytes) throw new Error("Unexpected snapshot size.");
      chunks.push(chunk);
    }
  } catch {
    throw new Error("Could not read the verified private Skoove build snapshot.");
  }
  const bytes = Buffer.concat(chunks, received);
  if (!verify(bytes)) throw new Error("The Skoove build snapshot checksum does not match the reviewed release.");
  const temporary = new URL("published.json.gz.tmp", target);
  await writeFile(temporary, bytes, { mode: 0o600 });
  await rename(temporary, target);
}
