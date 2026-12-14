import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const project = "prj_QNb03krURyCoursgQNy7QxEQXrqU";
const team = "team_Naq6q5YxVzbZ8Ey8naCzeDPC";
const repository = "dragos-vlasie/skoove-blockforge";
const domain = "blockforge-skoove-client.vercel.app";
const publicOrigin = "https://" + domain;
const audience = "https://vercel.com/" + project + "/skoove-share-release";
const authHeader = "x-vercel-trusted-oidc-idp-token";
const pathsFile = fileURLToPath(new URL("../performance-paths.json", import.meta.url));
const readJson = async path => JSON.parse(await readFile(path, "utf8"));
const saveJson = (path, data) => writeFile(path, JSON.stringify(data, null, 2) + "\n");
const deploymentId = /^dpl_[a-zA-Z0-9]+$/;

export function commitFromPush(event, sha) {
  if (event.repository?.full_name !== repository || event.ref !== "refs/heads/main" ||
      event.deleted || !/^[a-f0-9]{40}$/.test(sha) || event.after !== sha) {
    throw new Error("The release must come from a push to main in the Skoove repository.");
  }
  return sha;
}

export function productionBuildForCommit(deployments, sha) {
  return deployments.find(deployment =>
    deployment.target === "production" && deployment.meta?.githubCommitRef === "main" &&
    deployment.meta?.githubCommitSha === sha && deploymentId.test(deployment.uid));
}

export async function waitForProductionBuild(sha, getDeployments, pause, attempts) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const build = productionBuildForCommit(await getDeployments(), sha);
    const state = build?.readyState ?? build?.state;
    if (state === "READY") return { id: build.uid, sha };
    if (state === "ERROR" || state === "CANCELED") {
      throw new Error(`The Skoove build ended in ${state} (${build.uid}).`);
    }
    if (attempt + 1 < attempts) await pause();
  }
  throw new Error("Vercel did not finish a share project build for this main commit in time.");
}

export function verifyDeployment(candidate, deployment) {
  const host = deployment.url;
  if (deployment.id !== candidate.id || deployment.projectId !== project || deployment.ownerId !== team ||
      deployment.readyState !== "READY" || deployment.target !== "production" ||
      deployment.meta?.githubCommitRef !== "main" || deployment.meta?.githubCommitSha !== candidate.sha ||
      !/^blockforge-skoove-client-[a-z0-9-]+\.vercel\.app$/.test(host)) {
    throw new Error("Vercel did not confirm the requested ready production deployment.");
  }
  return "https://" + host;
}

function hasNoindex(robots) {
  const normalized = robots.toLowerCase();
  const general = normalized.split(/(?:^|,)\s*[a-z0-9_-]+:/, 1)[0];
  return general.split(/[,\s]+/).includes("noindex") && !normalized.split(/[:,\s]+/).includes("index");
}

export function verifyStagedRoutes(proof, release, paths) {
  assert.equal(proof.id, release.id, "The route checks must identify this deployment.");
  assert.equal(proof.sha, release.sha, "The route checks must identify this commit.");
  assert.deepEqual(proof.records.map(record => record.path), paths, "The staged route checks are incomplete.");
  assert.match(proof.runtime, /^[a-f0-9]{64}$/, "The staged routes must use an identified runtime.");
  for (const record of proof.records) {
    assert.ok(hasNoindex(record.robots), record.path + " must send noindex.");
    assert.equal(record.runtime, proof.runtime, record.path + " must use the verified runtime.");
  }
}

async function requestJson(url, token, service, body) {
  const method = body === undefined ? "GET" : "POST";
  assert.ok(token, `Missing ${service} release authentication.`);
  const response = await fetch(url, {
    method,
    headers: { authorization: `Bearer ${token}`, accept: "application/json", "content-type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  });
  assert.ok(response.ok, `${service} ${method} failed (HTTP ${response.status}).`);
  if (method === "GET") return response.json();
  await response.body?.cancel();
}

function vercel(path, body, query = {}) {
  const url = new URL(path, "https://api.vercel.com");
  url.search = new URLSearchParams({ teamId: team, ...query });
  return requestJson(url, process.env.SKOOVE_VERCEL_RELEASE_TOKEN, "Vercel", body);
}

const currentAlias = async () => {
  const alias = await vercel("/v4/aliases/" + domain);
  const id = alias.deployment?.id ?? alias.deploymentId;
  assert.ok(alias.projectId === project && deploymentId.test(id), "The public alias must belong to this project.");
  return id;
};

async function verifyProject() {
  const settings = await vercel("/v9/projects/" + project);
  assert.equal(settings.id, project);
  assert.equal(settings.accountId, team);
  assert.equal(settings.link?.repoId, 1375167082);
  assert.equal(settings.autoAssignCustomDomains, false, "Automatic assignment must stay off until the staged routes pass.");
  assert.equal(settings.link?.productionBranch, "main");
  const { domains, pagination } = await vercel(`/v9/projects/${project}/domains`);
  assert.ok(!pagination?.next, "The production domains list is incomplete.");
  assert.deepEqual(domains.filter(item => !item.gitBranch && !item.customEnvironmentId).map(item => item.name), [domain],
    "Promotion must affect only the Skoove share domain.");
}

async function stagedHeaders() {
  const endpoint = new URL(process.env.ACTIONS_ID_TOKEN_REQUEST_URL);
  endpoint.searchParams.set("audience", audience);
  const { value } = await requestJson(endpoint, process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN, "GitHub OIDC");
  assert.ok(typeof value === "string" && value, "GitHub Actions did not issue an OIDC token.");
  return { [authHeader]: value };
}

async function smoke(origin, paths, headers = {}) {
  const records = await Promise.all(paths.map(async path => {
    const response = await fetch(origin + path, { headers, redirect: "manual", signal: AbortSignal.timeout(20000) });
    assert.equal(response.status, 200, path + " must return HTTP 200.");
    const robots = response.headers.get("x-robots-tag") ?? "";
    assert.ok(hasNoindex(robots), path + " must send noindex.");
    const runtime = response.headers.get("x-blox-runtime");
    assert.match(runtime ?? "", /^[a-f0-9]{64}$/, path + " must have an identified Blox runtime.");
    const html = await response.text();
    assert.match(html, /<h1(?:\s|>)/i, path + " must render a document heading.");
    if (path === "/blog/o-holy-night-piano-tutorial/") {
      assert.match(html, /href="https:\/\/(?:www\.)?youtube\.com\/watch\?v=22O7TrSxWUI\b/, path + " must retain a working video fallback.");
    }
    return { path, robots, runtime };
  }));
  assert.equal(new Set(records.map(record => record.runtime)).size, 1, "The tested pages must use one runtime.");
  return { runtime: records[0].runtime, records };
}

async function main(mode) {
  assert.equal(process.env.GITHUB_EVENT_NAME, "push");
  assert.equal(process.env.GITHUB_REF, "refs/heads/main");
  const sha = commitFromPush(await readJson(process.env.GITHUB_EVENT_PATH), process.env.GITHUB_SHA);
  const root = join(process.env.RUNNER_TEMP, "skoove-share-release");
  await mkdir(root, { recursive: true });
  const identityPath = join(root, "deployment.json");
  if (mode === "identify") {
    await verifyProject();
    const candidate = await waitForProductionBuild(sha, async () => {
      const { deployments } = await vercel("/v6/deployments", undefined, { projectId: project, limit: "25" });
      return deployments;
    }, () => delay(15000), 60);
    const origin = verifyDeployment(candidate, await vercel("/v13/deployments/" + candidate.id));
    await saveJson(identityPath, { ...candidate, origin, previous: await currentAlias() });
    console.log("Verified staged Skoove deployment " + candidate.id);
    return;
  }

  const release = await readJson(identityPath);
  assert.ok(deploymentId.test(release.id), "The release evidence must identify a Vercel deployment.");
  assert.equal(sha, release.sha);
  const candidate = { id: release.id, sha };
  const articlePaths = await readJson(pathsFile);
  assert.equal(articlePaths.length, 13);
  assert.equal(new Set(articlePaths).size, articlePaths.length);
  assert.ok(articlePaths.every(path => /^\/blog\/[a-z0-9-]+\/$/.test(path)));
  const paths = ["/blog/", ...articlePaths];
  const proofPath = join(root, "staged-http.json");

  if (mode === "verify-staged") {
    const proof = await smoke(release.origin, paths, await stagedHeaders());
    await saveJson(proofPath, { ...proof, id: release.id, sha });
    console.log(`Verified ${paths.length} staged routes with HTTP 200 and noindex.`);
    return;
  }

  const proof = await readJson(proofPath);
  verifyStagedRoutes(proof, release, paths);
  if (mode === "release") {
    await verifyProject();
    assert.equal(verifyDeployment(candidate, await vercel("/v13/deployments/" + candidate.id)), release.origin);
    const alias = await currentAlias();
    if (alias !== release.id) {
      assert.equal(alias, release.previous, "The share link changed during checks. Start a new verification.");
      const ref = await requestJson(
        `https://api.github.com/repos/${repository}/git/ref/heads/main`, process.env.GH_TOKEN, "GitHub",
      );
      assert.equal(ref.object?.sha, release.sha, "A newer main commit superseded this release.");
      await vercel(`/v2/deployments/${release.id}/aliases`, { alias: domain });
    }
    for (let attempt = 0; attempt < 30; attempt += 1) {
      if (await currentAlias() === release.id) {
        await verifyProject();
        return;
      }
      await delay(5000);
    }
    throw new Error("Vercel did not confirm the public alias switch within 150 seconds.");
  }

  assert.equal(mode, "verify-public", "Unknown release operation.");
  const result = await smoke(publicOrigin, paths);
  assert.equal(result.runtime, proof.runtime, "The public link must serve the verified runtime.");
  await saveJson(join(root, "public-http.json"), { ...result, id: release.id, sha });
  console.log(`Verified ${paths.length} public routes with HTTP 200 and noindex.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    await main(process.argv[2]);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
