import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { commitFromPush, productionBuildForCommit, verifyDeployment, verifyReport, waitForProductionBuild } from "./share-release.mjs";

const sha = "6f94ae3166f220339a861826dbeb4cf685c1f11b";
const id = "dpl_293CxZm9xyRT8uv3658xiKsnXjPr";
const projectId = "prj_QNb03krURyCoursgQNy7QxEQXrqU";
const url = "blockforge-skoove-client-n1ndmlcnb-dragos-vlasies-projects.vercel.app";
const origin = "https://" + url;
const paths = JSON.parse(await readFile(new URL("../performance-paths.json", import.meta.url), "utf8"));

const event = {
  ref: "refs/heads/main",
  repository: { full_name: "dragos-vlasie/skoove-blockforge" },
  after: sha,
  deleted: false,
};

const ready = { uid: id, target: "production", state: "READY", meta: { githubCommitRef: "main", githubCommitSha: sha } };

test("accepts only a push for this main commit", () => {
  assert.equal(commitFromPush(event, sha), sha);
  for (const change of [
    { ref: "refs/heads/another-branch" },
    { repository: { full_name: "someone-else/fork" } },
    { after: "a".repeat(40) },
    { deleted: true },
  ]) {
    assert.throws(() => commitFromPush({ ...event, ...change }, sha), /push to main/);
  }
});

test("polls until the exact main production build is ready, ignoring preview builds and older commits", async () => {
  const preview = { ...ready, uid: "dpl_preview", target: null };
  const old = { ...ready, uid: "dpl_old", meta: { ...ready.meta, githubCommitSha: "a".repeat(40) } };
  assert.equal(productionBuildForCommit([preview, old, ready], sha), ready);
  let polls = 0;
  let waits = 0;
  const getDeployments = async () => {
    polls++;
    return polls >= 3 ? [preview, old, ready] : [preview, old, { ...ready, state: "BUILDING" }];
  };
  assert.deepEqual(await waitForProductionBuild(sha, getDeployments, async () => { waits++; }, 4), { id, sha });
  assert.equal(waits, 2);
  await assert.rejects(waitForProductionBuild(sha, async () => [{ ...ready, state: "ERROR" }], async () => {}, 1), /ended in ERROR/);
  await assert.rejects(waitForProductionBuild(sha, async () => [preview, old], async () => {}, 1), /in time/);
});

test("rejects mismatched deployment metadata and untrusted deployment domains", () => {
  const deployment = {
    id, projectId, ownerId: "team_Naq6q5YxVzbZ8Ey8naCzeDPC", url, target: "production",
    readyState: "READY", meta: { githubCommitRef: "main", githubCommitSha: sha },
  };
  assert.equal(verifyDeployment({ id, sha }, deployment), origin);
  for (const change of [
    { ownerId: "team_other" }, { projectId: "prj_other" }, { id: "dpl_other" },
    { readyState: "BUILDING" }, { url: url + ".example.org" },
    { meta: { githubCommitRef: "main", githubCommitSha: "b".repeat(40) } },
  ]) {
    assert.throws(() => verifyDeployment({ id, sha }, { ...deployment, ...change }), /did not confirm/);
  }
});

test("requires all 130 stock Lighthouse runs for the exact deployment and enforces the thresholds", () => {
  const report = {
    passed: true,
    options: { base: origin, renderer: "stock" },
    results: paths.flatMap(path => ["mobile", "desktop"].flatMap(device =>
      [1, 2, 3, 4, 5].map(run => ({ path, device, run, score: 95, metrics: { lcpMs: 1999, cls: 0.1 } })))),
  };
  const pass = (item, score, lcp, cls) => item.score >= score && item.metrics.lcpMs < lcp && item.metrics.cls <= cls;
  assert.equal(report.results.length, 130);
  assert.doesNotThrow(() => verifyReport(report, origin, paths, pass));
  assert.throws(() => verifyReport(report, "https://example.net", paths, pass), /different host/);
  assert.throws(() => verifyReport({ ...report, passed: false }, origin, paths, pass), /gate failed/);
  const rest = report.results.slice(1);
  assert.throws(() => verifyReport({ ...report, results: rest }, origin, paths, pass), /missing/);
  assert.throws(() => verifyReport({ ...report, results: [rest[0], ...rest] }, origin, paths, pass), /duplicated/);
  const failed = { ...report.results[0], metrics: { lcpMs: 2000, cls: 0.1 } };
  assert.throws(() => verifyReport({ ...report, results: [failed, ...rest] }, origin, paths, pass), /run failed/);
});
