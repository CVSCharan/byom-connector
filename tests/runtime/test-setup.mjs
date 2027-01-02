#!/usr/bin/env node
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

const REPO_ROOT = process.cwd();
const FIXTURE_DIR = path.join(REPO_ROOT, "tests", "runtime", "fixtures");
const SECRET = `mock-token-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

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
    BYOM_TIMEOUT_SECONDS: "1",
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
  // 1. Happy path + Authorization header check + capability filtering + comma/invalid ID rejection (R13)
  let seenAuthHeader = "";
  handler = (req, res) => {
    seenAuthHeader = req.headers["authorization"] || "";
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({
      data: [
        { id: "model-a", capabilities: { streaming: true } },
        { id: "model-a", capabilities: { streaming: true } },
        { id: "bad,comma-model", capabilities: { streaming: true } },
        { id: "bad space-model", capabilities: { streaming: true } },
        { id: "model-no-stream", capabilities: { streaming: false } },
        { id: "model-tool-only", capabilities: { tool_selection_only: true } },
        { id: "model-no-caps" },
        { id: "   " },
      ],
    }));
  };
  const stateFile = path.join(os.tmpdir(), `agy-state-${Date.now()}.json`);
  fs.writeFileSync(stateFile, JSON.stringify({ providers: { "existing-provider": { models: "keep-me" } } }));

  const ok = await runScript({ MOCK_AGY_STATE_FILE: stateFile });
  assert.equal(ok.status, 0, `Expected exit 0, got ${ok.status}: ${ok.stderr}`);
  assert.equal(seenAuthHeader, `Bearer ${SECRET}`, "Exact Authorization Bearer header required");
  assert.equal(ok.calls.length, 3, "Expected add-provider, sync-antigravity, doctor");
  assert.ok(ok.calls[0].args.includes("model-a,model-no-caps"), `Unexpected models: ${ok.calls[0].args}`);
  assert.equal(ok.calls[0].keyMatches, true);

  // 2. Stateful repeated execution preserves unrelated provider & avoids duplicates (R10)
  const repeat = await runScript({ MOCK_AGY_STATE_FILE: stateFile });
  assert.equal(repeat.status, 0);
  const finalState = JSON.parse(fs.readFileSync(stateFile, "utf8"));
  assert.deepEqual(Object.keys(finalState.providers).sort(), ["existing-provider", "mockprov"]);
  assert.equal(finalState.providers["existing-provider"].models, "keep-me");
  fs.unlinkSync(stateFile);

  // 3. Downstream CLI credential leakage is redacted (R09)
  const leakRes = await runScript({ MOCK_AGY_LEAK_SECRET: "1" });
  assert.equal(leakRes.status, 0);
  assert.ok(leakRes.stdout.includes("[REDACTED]"), "Downstream secret must be redacted");

  // 4. Negative doctor JSON with exit code 0 fails setup (R08)
  const badSync = await runScript({ MOCK_AGY_DOCTOR_INSYNC: "false" });
  assert.notEqual(badSync.status, 0, "inSync: false with exit 0 must fail");
  const badOk = await runScript({ MOCK_AGY_DOCTOR_OK: "false" });
  assert.notEqual(badOk.status, 0, "ok: false with exit 0 must fail");

  // 5. Unsupported installed agy-byom version fails fast (R11)
  const oldVer = await runScript({ MOCK_AGY_VERSION: "v0.9.0" });
  assert.notEqual(oldVer.status, 0, "Unsupported agy-byom version must fail");
  assert.equal(oldVer.calls.length, 0);

  // 6. Malformed JSON / empty data
  handler = (_req, res) => { res.writeHead(200); res.end("not-json"); };
  assert.notEqual((await runScript()).status, 0);
  handler = (_req, res) => { res.writeHead(200); res.end(JSON.stringify({ data: [] })); };
  assert.notEqual((await runScript()).status, 0);

  // 7. Auth/NotFound fail fast (401, 403, 404) without retrying
  for (const code of [401, 403, 404]) {
    let hits = 0;
    handler = (_req, res) => { hits++; res.writeHead(code); res.end("denied"); };
    const authFail = await runScript();
    assert.notEqual(authFail.status, 0);
    assert.equal(hits, 1, `HTTP ${code} must not retry`);
  }

  // 8. Transient 429/503 recovers, and persistent 503 exhausts retries cleanly (R14)
  let hits = 0;
  handler = (_req, res) => {
    hits++;
    if (hits === 1) { res.writeHead(503); res.end("busy"); return; }
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ data: [{ id: "recovered", capabilities: { streaming: true } }] }));
  };
  assert.equal((await runScript()).status, 0);
  assert.equal(hits, 2);

  let exhaustHits = 0;
  handler = (_req, res) => { exhaustHits++; res.writeHead(503); res.end("still busy"); };
  const exhausted = await runScript();
  assert.notEqual(exhausted.status, 0);
  assert.equal(exhaustHits, 2, "1 initial + 1 retry");

  // 9. Timeout fails cleanly within bound (R14)
  handler = (_req, _res) => { /* intentionally hang past BYOM_TIMEOUT_SECONDS=1 */ };
  const timedOut = await runScript({ BYOM_MAX_RETRIES: "0" });
  assert.notEqual(timedOut.status, 0);

  // 10. Downstream commands do not execute if an earlier mandatory step fails (R10)
  handler = (_req, res) => {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ data: [{ id: "m1", capabilities: { streaming: true } }] }));
  };
  const failAdd = await runScript({ MOCK_AGY_FAIL_AT: "add-provider" });
  assert.notEqual(failAdd.status, 0);
  assert.equal(failAdd.calls.length, 1, "Must stop immediately after add-provider fails");

  const failSync = await runScript({ MOCK_AGY_FAIL_AT: "sync-antigravity" });
  assert.notEqual(failSync.status, 0);
  assert.equal(failSync.calls.length, 2, "Must stop immediately after sync-antigravity fails");

  // 11. R16: Child-process argv inspection must never expose raw API key
  if (process.platform !== "win32") {
    const spyDir = fs.mkdtempSync(path.join(os.tmpdir(), "agy-node-spy-"));
    const spyLog = path.join(spyDir, "argv.jsonl");
    const spyBin = path.join(spyDir, "node");
    fs.writeFileSync(
      spyBin,
      `#!${process.execPath}\nconst fs = require("fs");\nfs.appendFileSync(${JSON.stringify(spyLog)}, JSON.stringify(process.argv) + "\\n");\nconst { spawnSync } = require("child_process");\nconst r = spawnSync(${JSON.stringify(process.execPath)}, process.argv.slice(2), { stdio: "inherit", env: process.env });\nprocess.exit(r.status ?? 1);\n`,
      { mode: 0o755 }
    );
    const spyRes = await runScript({ PATH: `${FIXTURE_DIR}${path.delimiter}${spyDir}${path.delimiter}${process.env.PATH}` });
    assert.equal(spyRes.status, 0, `Spy run failed: ${spyRes.stderr}`);
    const argvLines = fs.readFileSync(spyLog, "utf8").trim().split("\n").filter(Boolean);
    assert.ok(argvLines.length > 0, "Expected node invocations to be recorded");
    for (const line of argvLines) {
      assert.equal(line.includes(SECRET), false, `R16 FAIL: raw API key found in child process argv: ${line}`);
    }
    fs.rmSync(spyDir, { recursive: true, force: true });
  }

  // 12. R17: Positive doctor validation rejects empty {} or missing antigravity fields even with exit 0
  const emptyDoc = await runScript({ MOCK_AGY_DOCTOR_EMPTY: "1" });
  assert.notEqual(emptyDoc.status, 0, "R17 FAIL: empty {} doctor response must fail");
  const missingAgDoc = await runScript({ MOCK_AGY_DOCTOR_MISSING_ANTIGRAVITY: "1" });
  assert.notEqual(missingAgDoc.status, 0, "R17 FAIL: doctor missing antigravity field must fail");

  // 13. R18: Version command returning valid version string but non-zero exit code must fail
  const badVerExit = await runScript({ MOCK_AGY_VERSION: "v1.6.1", MOCK_AGY_VERSION_EXIT: "2" });
  assert.notEqual(badVerExit.status, 0, "R18 FAIL: non-zero agy-byom --version exit must fail");
  assert.equal(badVerExit.calls.length, 0);

  // 14. Partial sync failure followed by recovery preserves unrelated providers (R10)
  const recoveryStateFile = path.join(os.tmpdir(), `agy-recovery-${Date.now()}.json`);
  fs.writeFileSync(recoveryStateFile, JSON.stringify({ providers: { "existing-provider": { models: "keep-me" } } }));
  const partialFail = await runScript({ MOCK_AGY_FAIL_AT: "sync-antigravity", MOCK_AGY_STATE_FILE: recoveryStateFile });
  assert.notEqual(partialFail.status, 0);
  assert.equal(partialFail.calls.length, 2, "Must stop at sync-antigravity failure");
  const recovered = await runScript({ MOCK_AGY_STATE_FILE: recoveryStateFile });
  assert.equal(recovered.status, 0, `Recovery run failed: ${recovered.stderr}`);
  const recoveredState = JSON.parse(fs.readFileSync(recoveryStateFile, "utf8"));
  assert.deepEqual(Object.keys(recoveredState.providers).sort(), ["existing-provider", "mockprov"]);
  assert.equal(recoveredState.providers["existing-provider"].models, "keep-me");
  assert.equal(recoveredState.synced, true);
  fs.unlinkSync(recoveryStateFile);

  // 15. R16 residual: --version output containing synthetic credential must not enter node argv
  if (process.platform !== "win32") {
    const spyDir = fs.mkdtempSync(path.join(os.tmpdir(), "agy-ver-spy-"));
    const spyLog = path.join(spyDir, "argv.jsonl");
    const spyBin = path.join(spyDir, "node");
    fs.writeFileSync(
      spyBin,
      `#!${process.execPath}\nconst fs = require("fs");\nfs.appendFileSync(${JSON.stringify(spyLog)}, JSON.stringify(process.argv) + "\\n");\nconst { spawnSync } = require("child_process");\nconst r = spawnSync(${JSON.stringify(process.execPath)}, process.argv.slice(2), { stdio: "inherit", env: process.env });\nprocess.exit(r.status ?? 1);\n`,
      { mode: 0o755 }
    );
    const verLeakRes = await runScript({
      MOCK_AGY_VERSION_LEAK: "1",
      PATH: `${FIXTURE_DIR}${path.delimiter}${spyDir}${path.delimiter}${process.env.PATH}`,
    });
    assert.equal(verLeakRes.status, 0, `Version leak run failed: ${verLeakRes.stderr}`);
    const argvLines = fs.readFileSync(spyLog, "utf8").trim().split("\n").filter(Boolean);
    for (const line of argvLines) {
      assert.equal(line.includes(SECRET), false, `R16 residual FAIL: version secret found in child argv: ${line}`);
    }
    fs.rmSync(spyDir, { recursive: true, force: true });
  }

  // 16. R09/R17 residual: doctor field containing synthetic credential must fail without leaking in diagnostics
  const docLeakField = await runScript({ MOCK_AGY_DOCTOR_LEAK_FIELD: "1" });
  assert.notEqual(docLeakField.status, 0, "R09/R17 residual FAIL: non-boolean doctor.ok must fail");

  console.log(`ALL S10.2 RUNTIME INTEGRATION TESTS PASSED on ${process.platform}`);
} finally {
  server.close();
}
