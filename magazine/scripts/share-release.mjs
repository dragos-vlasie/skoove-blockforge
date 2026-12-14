import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath, pathToFileURL } from "node:url";

const project = "prj_QNb03krURyCoursgQNy7QxEQXrqU";
const team = "team_Naq6q5YxVzbZ8Ey8naCzeDPC";
const repository = "dragos-vlasie/skoove-blockforge";
const domain = "blockforge-skoove-client.vercel.app";
const publicOrigin = "https://" + domain;
const audience = "https://vercel.com/" + project + "/skoove-share-release";
const authHeader = "x-vercel-trusted-oidc-idp-token";
const pathsFile = fileURLToPath(new URL("../performance-paths.json", import.meta.url));
const options = { runs: 5, devices: ["mobile", "desktop"], minimum: 95, maximumLcpMs: 2000, maximumCls: 0.1, renderer: "stock", paths: pathsFile };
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

export function verifyReport(report, origin, paths, auditPassed) {
  const expected = new Set(paths.flatMap(path =>
    options.devices.flatMap(device => Array.from({ length: options.runs }, (_, index) =>
      JSON.stringify([path, device, index + 1])))));
  assert.equal(report.passed, true, "The hosted performance gate failed.");
  assert.equal(report.options.base, origin, "The performance results are for a different host.");
  assert.equal(report.options.renderer, options.renderer, "The performance runs must use stock Lighthouse.");
  for (const result of report.results) {
    assert.ok(expected.delete(JSON.stringify([result.path, result.device, result.run])), "An audit is duplicated or unexpected.");
    assert.ok(auditPassed(result, options.minimum, options.maximumLcpMs, options.maximumCls), "A performance run failed.");
  }
  assert.equal(expected.size, 0, "One or more required performance runs are missing.");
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
  assert.equal(settings.autoAssignCustomDomains, false, "Automatic assignment must stay off so the exact build is audited first.");
  assert.equal(settings.link?.productionBranch, "main");
  const { domains, pagination } = await vercel(`/v9/projects/${project}/domains`);
  assert.ok(!pagination?.next, "The production domains list is incomplete.");
  assert.deepEqual(domains.filter(item => !item.gitBranch && !item.customEnvironmentId).map(item => item.name), [domain],
    "Promotion must affect only the Skoove share domain.");
}

function createAuditIdentity() {
  let token;
  let expiresAt = 0;
  let refresh;
  const secrets = new Set();
  return {
    async headers() {
      if (Date.now() + 30000 >= expiresAt) {
        refresh ??= (async () => {
          const endpoint = new URL(process.env.ACTIONS_ID_TOKEN_REQUEST_URL);
          endpoint.searchParams.set("audience", audience);
          const data = await requestJson(endpoint, process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN, "GitHub OIDC");
          const value = data.value;
          const [, payload] = typeof value === "string" ? value.split(".") : [];
          assert.ok(payload, "GitHub Actions did not issue an OIDC token.");
          const expires = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")).exp * 1000;
          assert.ok(expires > Date.now() + 30000, "GitHub Actions issued an expired OIDC token.");
          secrets.add(value);
          // Register the token with GitHub's log masker before sending any browser requests.
          console.log("::add-mask::" + value);
          token = value;
          expiresAt = expires;
        })().finally(() => { refresh = undefined; });
        await refresh;
      }
      return { [authHeader]: token };
    },
    redact(value) {
      let output = value;
      for (const secret of secrets) output = output.replaceAll(secret, "[redacted]");
      return output;
    },
  };
}

async function smoke(origin, paths, identity) {
  const records = [];
  for (const path of ["/blog/", ...paths]) {
    const response = await fetch(origin + path, {
      headers: identity ? await identity.headers() : {},
      redirect: "manual",
      signal: AbortSignal.timeout(20000),
    });
    assert.equal(response.status, 200, path + " must return HTTP 200.");
    const robots = response.headers.get("x-robots-tag") ?? "";
    const directives = robots.toLowerCase().split(/[,\s]+/);
    assert.ok(directives.includes("noindex") && !directives.includes("index"), path + " must send noindex.");
    const runtime = response.headers.get("x-blox-runtime");
    assert.match(runtime ?? "", /^[a-f0-9]{64}$/, path + " must have an identified Blox runtime.");
    const html = await response.text();
    assert.match(html, /<h1(?:\s|>)/i, path + " must render a document heading.");
    if (path === "/blog/o-holy-night-piano-tutorial/") {
      assert.match(html, /href="https:\/\/(?:www\.)?youtube\.com\/watch\?v=22O7TrSxWUI\b/, path + " must retain a working video fallback.");
    }
    records.push({ path, robots, runtime });
  }
  assert.equal(new Set(records.map(record => record.runtime)).size, 1, "The tested pages must use one runtime.");
  return { runtime: records[0].runtime, records };
}

async function runAudit(origin, output, sdk, identity) {
  if (!identity) return sdk.auditSite({ ...options, base: origin, output });

  const require = createRequire(import.meta.url);
  const lighthousePath = require.resolve("lighthouse");
  const { default: lighthouse } = await import(pathToFileURL(lighthousePath).href);
  const { connect } = await import(pathToFileURL(createRequire(lighthousePath).resolve("puppeteer-core")).href);
  return sdk.auditSite({ ...options, base: origin, output }, {
    lighthouse: async (url, flags, config) => {
      assert.equal(new URL(url).origin, origin);
      const browser = await connect({ browserURL: `http://127.0.0.1:${flags.port}` });
      let context;
      try {
        context = await browser.createBrowserContext();
        const page = await context.newPage();
        const client = await page.createCDPSession();
        // CDP applies the header only to the intercepted request. Redirects are checked again.
        const headers = await identity.headers();
        await client.send("Fetch.enable", { patterns: [{ urlPattern: origin + "/*" }] });
        let interceptionFailed = false;
        client.on("Fetch.requestPaused", event => {
          const request = { requestId: event.requestId };
          if (new URL(event.request.url).origin === origin) {
            request.headers = Object.entries({ ...event.request.headers, ...headers })
              .map(([name, value]) => ({ name, value }));
          }
          void client.send("Fetch.continueRequest", request).catch(() => { interceptionFailed = true; });
        });
        const result = await lighthouse(url, flags, config, page);
        assert.ok(!interceptionFailed, "Could not authenticate all protected requests during the audit.");
        const redact = object => JSON.parse(identity.redact(JSON.stringify(object)));
        return { lhr: redact(result.lhr), artifacts: { Trace: redact(result.artifacts?.Trace ?? null) } };
      } catch (error) {
        throw new Error(identity.redact(error.message));
      } finally {
        try {
          await context?.close();
        } finally {
          browser.disconnect();
        }
      }
    },
  });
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
  const paths = await readJson(pathsFile);
  assert.equal(new Set(paths).size, 13);
  assert.ok(paths.every(path => /^\/blog\/[a-z0-9-]+\/$/.test(path)));
  const sdk = await import("../node_modules/@blox-cms/sdk/bin/audit-site.mjs");
  const stagedDir = join(root, "staged");
  const proofPath = join(root, "staged-http.json");

  if (mode === "audit-staged") {
    const identity = createAuditIdentity();
    const proof = await smoke(release.origin, paths, identity);
    await saveJson(proofPath, { ...proof, id: release.id, sha: release.sha });
    verifyReport(await runAudit(release.origin, stagedDir, sdk, identity), release.origin, paths, sdk.auditPassed);
    return;
  }

  const proof = await readJson(proofPath);
  assert.equal(proof.id, release.id);
  assert.equal(proof.sha, release.sha);
  assert.equal(proof.records.length, paths.length + 1);
  if (mode === "release") {
    verifyReport(await readJson(join(stagedDir, "results.json")), release.origin, paths, sdk.auditPassed);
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

  assert.equal(mode, "audit-public", "Unknown release operation.");
  const verifyPublic = async label => {
    const result = await smoke(publicOrigin, paths);
    assert.equal(result.runtime, proof.runtime, "The public link must serve the verified runtime.");
    await saveJson(join(root, "public-http-" + label + ".json"), result);
  };
  await verifyPublic("before");
  const report = await runAudit(publicOrigin, join(root, "public"), sdk);
  await verifyPublic("after");
  verifyReport(report, publicOrigin, paths, sdk.auditPassed);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    await main(process.argv[2]);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
