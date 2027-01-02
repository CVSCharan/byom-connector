#!/usr/bin/env node
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

const REPO_ROOT = process.cwd();
const FIXTURE_DIR = path.join(REPO_ROOT, "tests", "runtime", "fixtures");
const OLD_KEY = `mock-old-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const NEW_KEY = `mock-new-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

if (process.platform !== "win32") {
  fs.chmodSync(path.join(FIXTURE_DIR, "agy-byom"), 0o755);
}

let handler = (_req, res) => {
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ data: [{ id: "m4", capabilities: { streaming: true } }] }));
};

const server = http.createServer((req, res) => handler(req, res));
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/v1`;

async function runLifecycle(scriptArgs, extraEnv = {}) {
  const logFile = path.join(os.tmpdir(), `agy-lc-log-${Date.now()}-${Math.random().toString(16).slice(2)}.jsonl`);
  const env = {
    ...process.env,
    PATH: `${FIXTURE_DIR}${path.delimiter}${process.env.PATH}`,
    MOCK_AGY_LOG: logFile,
    BYOM_TIMEOUT_SECONDS: "1",
    BYOM_MAX_RETRIES: "0",
    ...extraEnv,
  };

  const cmd = process.platform === "win32" ? "pwsh" : "bash";
  const args =
    process.platform === "win32"
      ? ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(REPO_ROOT, "scripts", "provider-lifecycle.ps1"), ...scriptArgs]
      : [path.join(REPO_ROOT, "scripts", "provider-lifecycle.sh"), ...scriptArgs];

  const res = await new Promise((resolve) => {
    const child = spawn(cmd, args, { env });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => child.kill("SIGKILL"), 20_000);
    child.stdout.on("data", (d) => { stdout += d.toString(); });
    child.stderr.on("data", (d) => { stderr += d.toString(); });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ status: code ?? 1, stdout, stderr });
    });
  });

  const calls = fs.existsSync(logFile)
    ? fs.readFileSync(logFile, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l))
    : [];
  if (fs.existsSync(logFile)) fs.unlinkSync(logFile);

  const combined = `${res.stdout}\n${res.stderr}`;
  assert.equal(combined.includes(OLD_KEY), false, "OLD_KEY leaked into stdout/stderr!");
  assert.equal(combined.includes(NEW_KEY), false, "NEW_KEY leaked into stdout/stderr!");
  return { status: res.status, stdout: res.stdout, stderr: res.stderr, calls };
}

const stateFile = path.join(os.tmpdir(), `agy-lc-state-${Date.now()}.json`);
fs.writeFileSync(stateFile, JSON.stringify({
  providers: {
    "existing-provider": { id: "existing-provider", name: "Existing", api: "openai-compatible", auth: "bearer", baseUrl: "http://127.0.0.1:1/v1", models: "keep-me" },
    "mockprov": { id: "mockprov", name: "Mock Provider", api: "openai-compatible", auth: "bearer", baseUrl, models: "m1,m2" },
  },
}));

try {
  // 1. List & Presets & Inspect
  const listed = await runLifecycle(["list"], { MOCK_AGY_STATE_FILE: stateFile });
  assert.equal(listed.status, 0, listed.stderr);
  const listJson = JSON.parse(listed.stdout);
  assert.equal(listJson.providers.length, 2);

  const presets = await runLifecycle(["presets"], { MOCK_AGY_STATE_FILE: stateFile });
  assert.equal(presets.status, 0, presets.stderr);
  assert.ok(JSON.parse(presets.stdout).presets.includes("openrouter"));

  const inspected = await runLifecycle(["inspect", "mockprov"], { MOCK_AGY_STATE_FILE: stateFile });
  assert.equal(inspected.status, 0, inspected.stderr);
  assert.deepEqual(JSON.parse(inspected.stdout).models, ["m1", "m2"]);

  // 2. Rotate key: negative pre-validation (401) must fail WITHOUT mutating config
  handler = (_req, res) => { res.writeHead(401); res.end("unauthorized"); };
  const badRotate = await runLifecycle(["rotate-key", "mockprov"], {
    MOCK_AGY_STATE_FILE: stateFile,
    NEW_PROVIDER_API_KEY: NEW_KEY,
  });
  assert.notEqual(badRotate.status, 0);
  assert.equal(badRotate.calls.some((c) => c.args[0] === "add-provider"), false, "Must not call add-provider on 401 preflight");

  // 3. Rotate key: positive pre-validation preserves models & unrelated provider
  let seenAuth = "";
  handler = (req, res) => {
    seenAuth = req.headers["authorization"] || "";
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ data: [{ id: "m4", capabilities: { streaming: true } }] }));
  };
  const okRotate = await runLifecycle(["rotate-key", "mockprov"], {
    MOCK_AGY_STATE_FILE: stateFile,
    NEW_PROVIDER_API_KEY: NEW_KEY,
    EXPECTED_SECRET_KEY: NEW_KEY,
  });
  assert.equal(okRotate.status, 0, okRotate.stderr);
  assert.equal(seenAuth, `Bearer ${NEW_KEY}`);
  const afterRotate = JSON.parse(fs.readFileSync(stateFile, "utf8"));
  assert.equal(afterRotate.providers.mockprov.models, "m1,m2");
  assert.equal(afterRotate.providers["existing-provider"].models, "keep-me");

  // 4. Rotate key rollback on doctor failure
  const failRotate = await runLifecycle(["rotate-key", "mockprov"], {
    MOCK_AGY_STATE_FILE: stateFile,
    NEW_PROVIDER_API_KEY: NEW_KEY,
    MOCK_AGY_FAIL_AT: "doctor",
  });
  assert.notEqual(failRotate.status, 0);
  assert.ok(failRotate.calls.some((c) => c.args[0] === "import-config"), "Must attempt rollback via import-config");

  // 5. Add, remove, and refresh models
  const added = await runLifecycle(["add-models", "mockprov", "m3"], {
    MOCK_AGY_STATE_FILE: stateFile,
    PROVIDER_API_KEY: NEW_KEY,
  });
  assert.equal(added.status, 0, added.stderr);
  assert.equal(JSON.parse(fs.readFileSync(stateFile, "utf8")).providers.mockprov.models, "m1,m2,m3");

  const removedModel = await runLifecycle(["remove-models", "mockprov", "m2"], {
    MOCK_AGY_STATE_FILE: stateFile,
    PROVIDER_API_KEY: NEW_KEY,
  });
  assert.equal(removedModel.status, 0, removedModel.stderr);
  assert.equal(JSON.parse(fs.readFileSync(stateFile, "utf8")).providers.mockprov.models, "m1,m3");

  const removeAllFail = await runLifecycle(["remove-models", "mockprov", "m1,m3"], {
    MOCK_AGY_STATE_FILE: stateFile,
    PROVIDER_API_KEY: NEW_KEY,
  });
  assert.notEqual(removeAllFail.status, 0, "Cannot remove last model");

  const refreshed = await runLifecycle(["refresh-models", "mockprov"], {
    MOCK_AGY_STATE_FILE: stateFile,
    PROVIDER_API_KEY: NEW_KEY,
  });
  assert.equal(refreshed.status, 0, refreshed.stderr);
  assert.equal(JSON.parse(fs.readFileSync(stateFile, "utf8")).providers.mockprov.models, "m1,m3,m4");

  // 6. Hide & Unhide picker visibility
  assert.equal((await runLifecycle(["hide", "mockprov/m1"], { MOCK_AGY_STATE_FILE: stateFile })).status, 0);
  assert.deepEqual(JSON.parse(fs.readFileSync(stateFile, "utf8")).hidden, ["mockprov/m1"]);
  assert.equal((await runLifecycle(["unhide", "mockprov/m1"], { MOCK_AGY_STATE_FILE: stateFile })).status, 0);
  assert.deepEqual(JSON.parse(fs.readFileSync(stateFile, "utf8")).hidden, []);

  // 7. Remove provider requires --confirm-remove and preserves unrelated providers
  const unconfirmed = await runLifecycle(["remove", "mockprov"], { MOCK_AGY_STATE_FILE: stateFile });
  assert.notEqual(unconfirmed.status, 0);
  assert.ok(JSON.parse(fs.readFileSync(stateFile, "utf8")).providers.mockprov);

  const confirmed = await runLifecycle(["remove", "mockprov", "--confirm-remove"], { MOCK_AGY_STATE_FILE: stateFile });
  assert.equal(confirmed.status, 0, confirmed.stderr);
  const finalState = JSON.parse(fs.readFileSync(stateFile, "utf8"));
  assert.deepEqual(Object.keys(finalState.providers), ["existing-provider"]);

  console.log(`ALL S10.3 PROVIDER LIFECYCLE TESTS PASSED on ${process.platform}`);
} finally {
  if (fs.existsSync(stateFile)) fs.unlinkSync(stateFile);
  server.close();
}
