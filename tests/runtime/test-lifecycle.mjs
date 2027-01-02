#!/usr/bin/env node
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";

const REPO_ROOT = process.cwd();
const FIXTURE_DIR = path.join(REPO_ROOT, "tests", "runtime", "fixtures");
const OLD_KEY = `mock-old-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const NEW_KEY = `mock-new-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const OTHER_KEY = `mock-other-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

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

async function runLifecycle(scriptArgs, extraEnv = {}, useRealCli = false) {
  const logFile = path.join(os.tmpdir(), `agy-lc-log-${Date.now()}-${Math.random().toString(16).slice(2)}.jsonl`);
  const env = {
    ...process.env,
    PATH: useRealCli ? process.env.PATH : `${FIXTURE_DIR}${path.delimiter}${process.env.PATH}`,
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
  assert.equal(combined.includes(OTHER_KEY), false, "OTHER_KEY leaked into stdout/stderr!");
  return { status: res.status, stdout: res.stdout, stderr: res.stderr, calls };
}

const tmpDir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "agy-lc-")));
const stateFile = path.join(tmpDir, "config.json");
const initialVault = {
  schemaVersion: 1,
  providers: [
    {
      id: "existing-provider",
      name: "Existing",
      enabled: true,
      api: "openai-compatible",
      auth: "bearer",
      baseUrl: "http://127.0.0.1:1/v1",
      apiKey: OTHER_KEY,
      models: [{ id: "keep-me", name: "keep-me", enabled: true }],
    },
    {
      id: "mockprov",
      name: "Mock Provider",
      enabled: true,
      api: "openai-compatible",
      auth: "bearer",
      baseUrl,
      apiKey: OLD_KEY,
      models: [
        { id: "m1", alias: "custom-m1", name: "Custom M1", enabled: true, hidden: true, contextWindow: 64000, maxTokens: 4096, roles: ["orchestrator"] },
        { id: "m2", name: "m2", enabled: true },
      ],
    },
    {
      id: "anthropic-native",
      name: "Anthropic",
      enabled: true,
      api: "anthropic-messages",
      auth: "apiKey",
      baseUrl: "https://api.anthropic.com",
      apiKey: OTHER_KEY,
      models: [{ id: "claude-sonnet", name: "claude-sonnet", enabled: true }],
    },
  ],
  routing: {
    defaultModel: "mockprov/m1",
    tierMap: { flash: "", flash_lite: "", pro: "" },
    fallbackOrder: ["existing-provider/keep-me"],
  },
  updatedAt: "2027-01-02T00:00:00Z",
};
fs.writeFileSync(stateFile, JSON.stringify(initialVault), { mode: 0o600 });

try {
  // 1. List, Presets, Inspect (no doctor / network probes)
  const listed = await runLifecycle(["--config", stateFile, "list"]);
  assert.equal(listed.status, 0, listed.stderr);
  assert.equal(JSON.parse(listed.stdout).providers.length, 3);
  assert.equal(listed.calls.some((c) => c.args[0] === "doctor" || c.args[0] === "test-tools"), false);

  const presets = await runLifecycle(["--config", stateFile, "presets"]);
  assert.equal(presets.status, 0, presets.stderr);
  assert.ok(JSON.parse(presets.stdout).presets.includes("openrouter"));

  const inspected = await runLifecycle(["--config", stateFile, "inspect", "mockprov"]);
  assert.equal(inspected.status, 0, inspected.stderr);
  assert.deepEqual(JSON.parse(inspected.stdout).models, ["m1", "m2"]);

  // 2. R23: Unsupported protocol (anthropic-messages + apiKey) fails safely before mutation
  const unsupportedRotate = await runLifecycle(["--config", stateFile, "rotate-key", "anthropic-native"], {
    NEW_PROVIDER_API_KEY: NEW_KEY,
  });
  assert.notEqual(unsupportedRotate.status, 0);
  assert.equal(unsupportedRotate.calls.some((c) => c.args[0] === "import-config"), false);

  // 3. R19/R20: Negative pre-validation (401) fails WITHOUT mutating config
  handler = (_req, res) => { res.writeHead(401); res.end("unauthorized"); };
  const badRotate = await runLifecycle(["--config", stateFile, "rotate-key", "mockprov"], {
    NEW_PROVIDER_API_KEY: NEW_KEY,
  });
  assert.notEqual(badRotate.status, 0);
  assert.equal(badRotate.calls.some((c) => c.args[0] === "import-config"), false);
  assert.equal(JSON.parse(fs.readFileSync(stateFile, "utf8")).providers[1].apiKey, OLD_KEY);

  // 4. R20/R21: Positive rotate-key preserves ALL custom model metadata & OTHER_KEY, and NEVER calls doctor
  let seenAuth = "";
  handler = (req, res) => {
    seenAuth = req.headers["authorization"] || "";
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ data: [{ id: "m4", capabilities: { streaming: true } }] }));
  };
  const okRotate = await runLifecycle(["--config", stateFile, "rotate-key", "mockprov"], {
    NEW_PROVIDER_API_KEY: NEW_KEY,
  });
  assert.equal(okRotate.status, 0, okRotate.stderr);
  assert.equal(seenAuth, `Bearer ${NEW_KEY}`);
  assert.equal(okRotate.calls.some((c) => c.args[0] === "doctor" || c.args[0] === "test-tools"), false, "R21: must not run doctor");
  const afterRotate = JSON.parse(fs.readFileSync(stateFile, "utf8"));
  const rotMock = afterRotate.providers.find((p) => p.id === "mockprov");
  assert.equal(rotMock.apiKey, NEW_KEY);
  assert.equal(rotMock.models[0].alias, "custom-m1");
  assert.equal(rotMock.models[0].contextWindow, 64000);
  assert.equal(rotMock.models[0].maxTokens, 4096);
  assert.deepEqual(rotMock.models[0].roles, ["orchestrator"]);
  assert.equal(rotMock.models[0].hidden, true);
  assert.equal(afterRotate.providers.find((p) => p.id === "existing-provider").apiKey, OTHER_KEY);

  // 5. R19: Failed rotate-key (sync-antigravity fails) MUST restore original vault key (NEW_KEY -> OLD_KEY)
  // First reset mockprov key to OLD_KEY
  afterRotate.providers.find((p) => p.id === "mockprov").apiKey = OLD_KEY;
  fs.writeFileSync(stateFile, JSON.stringify(afterRotate), { mode: 0o600 });
  const failRotate = await runLifecycle(["--config", stateFile, "rotate-key", "mockprov"], {
    NEW_PROVIDER_API_KEY: NEW_KEY,
    MOCK_AGY_FAIL_AT: "sync-antigravity",
  });
  assert.notEqual(failRotate.status, 0);
  const rolledBack = JSON.parse(fs.readFileSync(stateFile, "utf8"));
  assert.equal(rolledBack.providers.find((p) => p.id === "mockprov").apiKey, OLD_KEY, "R19: rollback must restore OLD_KEY!");

  // 6. R22: Concurrency conflict detection aborts without mutation
  const concurrentConflict = await runLifecycle(["--config", stateFile, "rotate-key", "mockprov"], {
    NEW_PROVIDER_API_KEY: NEW_KEY,
    MOCK_AGY_BUMP_UPDATED_AT: "1",
  });
  assert.notEqual(concurrentConflict.status, 0);
  assert.equal(JSON.parse(fs.readFileSync(stateFile, "utf8")).providers.find((p) => p.id === "mockprov").apiKey, OLD_KEY);

  // 7. R20/R23: Model-only operations do NOT require or alter credentials & preserve metadata
  const added = await runLifecycle(["--config", stateFile, "add-models", "mockprov", "m3"]);
  assert.equal(added.status, 0, added.stderr);
  const afterAdd = JSON.parse(fs.readFileSync(stateFile, "utf8")).providers.find((p) => p.id === "mockprov");
  assert.deepEqual(afterAdd.models.map((m) => m.id), ["m1", "m2", "m3"]);
  assert.equal(afterAdd.apiKey, OLD_KEY, "R23: add-models must preserve stored key");
  assert.equal(afterAdd.models[0].alias, "custom-m1");

  const removedModel = await runLifecycle(["--config", stateFile, "remove-models", "mockprov", "m2"]);
  assert.equal(removedModel.status, 0, removedModel.stderr);
  assert.deepEqual(JSON.parse(fs.readFileSync(stateFile, "utf8")).providers.find((p) => p.id === "mockprov").models.map((m) => m.id), ["m1", "m3"]);

  const removeAllFail = await runLifecycle(["--config", stateFile, "remove-models", "mockprov", "m1,m3"]);
  assert.notEqual(removeAllFail.status, 0);

  const refreshed = await runLifecycle(["--config", stateFile, "refresh-models", "mockprov"], { PROVIDER_API_KEY: OLD_KEY });
  assert.equal(refreshed.status, 0, refreshed.stderr);
  assert.deepEqual(JSON.parse(fs.readFileSync(stateFile, "utf8")).providers.find((p) => p.id === "mockprov").models.map((m) => m.id), ["m1", "m3", "m4"]);

  // 8. R22: Remove blocked when routing references provider; succeeds after routing cleared
  const unconfirmed = await runLifecycle(["--config", stateFile, "remove", "mockprov"]);
  assert.notEqual(unconfirmed.status, 0);
  const routingBlocked = await runLifecycle(["--config", stateFile, "remove", "mockprov", "--confirm-remove"]);
  assert.notEqual(routingBlocked.status, 0, "R22: must block removal when routing references provider");

  // Clear routing ref and remove
  const curVault = JSON.parse(fs.readFileSync(stateFile, "utf8"));
  curVault.routing.defaultModel = "";
  fs.writeFileSync(stateFile, JSON.stringify(curVault), { mode: 0o600 });
  const confirmed = await runLifecycle(["--config", stateFile, "remove", "mockprov", "--confirm-remove"]);
  assert.equal(confirmed.status, 0, confirmed.stderr);
  const afterRemove = JSON.parse(fs.readFileSync(stateFile, "utf8"));
  assert.deepEqual(afterRemove.providers.map((p) => p.id), ["existing-provider", "anthropic-native"]);
  assert.equal(afterRemove.providers[0].apiKey, OTHER_KEY);

  // 9. R21: Explicit live probe gate
  const unauthProbe = await runLifecycle(["--config", stateFile, "test-connectivity", "existing-provider", "keep-me"]);
  assert.notEqual(unauthProbe.status, 0);
  const authProbe = await runLifecycle(["--config", stateFile, "test-connectivity", "existing-provider", "keep-me", "--confirm-live-probe"]);
  assert.equal(authProbe.status, 0, authProbe.stderr);

  // 10. R24: Real pinned agy-byom v1.6.1 contract test (if installed on host, isolated temp --config)
  const hasRealAgy = spawnSync("agy-byom", ["--version"], { encoding: "utf8" });
  if (hasRealAgy.status === 0 && (hasRealAgy.stdout || "").includes("1.6.1") && process.platform !== "win32") {
    const realCfg = path.join(tmpDir, "real-vault.json");
    const addRes = spawnSync("agy-byom", [
      "add-provider", "--config", realCfg, "--id", "realmock", "--name", "RealMock",
      "--api", "openai-compatible", "--auth", "bearer", "--base-url", baseUrl,
      "--api-key-env", "REAL_OLD_KEY", "--model", "m1", "--alias", "real-alias", "--context", "64000", "--max-tokens", "4096", "--json",
    ], { env: { ...process.env, REAL_OLD_KEY: OLD_KEY }, encoding: "utf8" });
    assert.equal(addRes.status, 0, addRes.stderr);

    const realRotate = await runLifecycle(["--config", realCfg, "rotate-key", "realmock"], {
      NEW_PROVIDER_API_KEY: NEW_KEY,
    }, true);
    assert.equal(realRotate.status, 0, realRotate.stderr);
    const realAfter = JSON.parse(fs.readFileSync(realCfg, "utf8"));
    assert.equal(realAfter.providers[0].apiKey, NEW_KEY);
    assert.equal(realAfter.providers[0].models[0].alias, "real-alias");
    assert.equal(realAfter.providers[0].models[0].contextWindow, 64000);
    assert.equal(realAfter.providers[0].models[0].maxTokens, 4096);
  }

  console.log(`ALL S10.3.1 PROVIDER LIFECYCLE TESTS PASSED on ${process.platform}`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
  server.close();
}
