#!/usr/bin/env node
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

const REPO_ROOT = process.cwd();
const FIXTURE_DIR = path.join(REPO_ROOT, "tests", "runtime", "fixtures");
const SECRET = "sk-test-never-leak-987654321";

// Ensure Unix fixture is executable
if (process.platform !== "win32") {
  fs.chmodSync(path.join(FIXTURE_DIR, "agy-byom"), 0o755);
}

let handler = (_req, res) => {
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ data: [] }));
};

const server = http.createServer((req, res) => handler(req, res));
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/v1`;

async function runScript(extraEnv = {}) {
  const logFile = path.join(os.tmpdir(), `agy-log-${Date.now()}-${Math.random().toString(16).slice(2)}.jsonl`);
  const env = {
    ...process.env,
    PATH: `${FIXTURE_DIR}${path.delimiter}${process.env.PATH}`,
    PROVIDER_BASE_URL: baseUrl,
    PROVIDER_API_KEY: SECRET,
    PROVIDER_ID: "mockprov",
    PROVIDER_NAME: "Mock Provider",
    MOCK_AGY_LOG: logFile,
    EXPECTED_SECRET_KEY: SECRET,
    BYOM_TIMEOUT_SECONDS: "2",
    BYOM_MAX_RETRIES: "1",
    ...extraEnv,
  };

  const cmd = process.platform === "win32" ? "pwsh" : "bash";
  const args =
    process.platform === "win32"
      ? ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(REPO_ROOT, "scripts", "setup-byom.ps1")]
      : [path.join(REPO_ROOT, "scripts", "setup-byom.sh")];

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
  assert.equal(combined.includes(SECRET), false, "Raw API key leaked into stdout/stderr!");
  return { status: res.status, stdout: res.stdout, stderr: res.stderr, calls };
}

try {
  // 1. Happy path + capability filtering + deduplication
  handler = (_req, res) => {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({
      data: [
        { id: "model-a", capabilities: { streaming: true } },
        { id: "model-a", capabilities: { streaming: true } },
        { id: "model-no-stream", capabilities: { streaming: false } },
        { id: "model-tool-only", capabilities: { tool_selection_only: true } },
        { id: "model-no-caps" },
        { id: "   " },
      ],
    }));
  };
  const ok = await runScript();
  assert.equal(ok.status, 0, `Expected exit 0, got ${ok.status}: ${ok.stderr}`);
  assert.equal(ok.calls.length, 3, "Expected add-provider, sync-antigravity, doctor");
  assert.equal(ok.calls[0].args[0], "add-provider");
  assert.ok(ok.calls[0].args.includes("model-a,model-no-caps"), `Unexpected models: ${ok.calls[0].args}`);
  assert.equal(ok.calls[0].keyMatches, true, "BYOM_PROVIDER_KEY must match secret");
  assert.equal(ok.calls[0].args.includes(SECRET), false, "Secret must never be in CLI args");
  assert.equal(ok.calls[1].args[0], "sync-antigravity");
  assert.equal(ok.calls[2].args[0], "doctor");

  // 2. Idempotency (repeated execution)
  const repeat = await runScript();
  assert.equal(repeat.status, 0, "Repeated execution should succeed idempotently");

  // 3. Empty / malformed / missing data
  handler = (_req, res) => {
    res.writeHead(200, { "content-type": "application/json" });
    res.end("not-json");
  };
  const badJson = await runScript();
  assert.notEqual(badJson.status, 0);
  assert.equal(badJson.calls.length, 0);

  handler = (_req, res) => {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ data: [] }));
  };
  const emptyModels = await runScript();
  assert.notEqual(emptyModels.status, 0);
  assert.equal(emptyModels.calls.length, 0);

  // 4. Auth/NotFound fail fast (401, 403, 404) without retrying
  for (const code of [401, 403, 404]) {
    let hits = 0;
    handler = (_req, res) => {
      hits++;
      res.writeHead(code);
      res.end("denied");
    };
    const authFail = await runScript();
    assert.notEqual(authFail.status, 0);
    assert.equal(hits, 1, `HTTP ${code} must not retry`);
    assert.equal(authFail.calls.length, 0);
  }

  // 5. Transient 503 / 429 recovers on retry
  for (const code of [429, 503]) {
    let hits = 0;
    handler = (_req, res) => {
      hits++;
      if (hits === 1) {
        res.writeHead(code);
        res.end("busy");
        return;
      }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ data: [{ id: "recovered-model", capabilities: { streaming: true } }] }));
    };
    const recovered = await runScript();
    assert.equal(recovered.status, 0, `HTTP ${code} should recover after bounded retry`);
    assert.equal(hits, 2);
  }

  // 6. Native agy-byom command failure propagates exit code (R01 / R05)
  handler = (_req, res) => {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ data: [{ id: "m1", capabilities: { streaming: true } }] }));
  };
  for (const failStep of ["add-provider", "sync-antigravity", "doctor"]) {
    const failed = await runScript({ MOCK_AGY_FAIL_AT: failStep });
    assert.notEqual(failed.status, 0, `Failure at ${failStep} must exit non-zero`);
  }

  console.log(`ALL RUNTIME INTEGRATION TESTS PASSED on ${process.platform}`);
} finally {
  server.close();
}
