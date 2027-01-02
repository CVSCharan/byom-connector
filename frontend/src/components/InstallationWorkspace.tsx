"use client";

import { useState } from "react";
import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";

type Platform = "unix" | "windows";
type StepId = "prereqs" | "install" | "connect" | "verify";

const STEPS: { id: StepId; number: string; title: string; summary: string }[] = [
  {
    id: "prereqs",
    number: "01",
    title: "Prerequisites",
    summary: "Antigravity, Git, Node.js 18+",
  },
  {
    id: "install",
    number: "02",
    title: "Install connector",
    summary: "Clone into Antigravity plugins",
  },
  {
    id: "connect",
    number: "03",
    title: "Connect provider",
    summary: "Export env vars and run setup",
  },
  {
    id: "verify",
    number: "04",
    title: "Verify & restart",
    summary: "Test tools and reload picker",
  },
];

const COMMANDS: Record<Platform, { clone: string; connect: string; filename: string; shell: string }> = {
  unix: {
    shell: "bash",
    filename: "setup-byom.sh",
    clone:
      "git clone https://github.com/CVSCharan/byom-connector.git \\\n  ~/.gemini/config/plugins/byom-connector",
    connect: `export PROVIDER_BASE_URL="https://your-provider.com/v1"
export PROVIDER_API_KEY="YOUR_API_KEY"
export PROVIDER_ID="myprovider"
export PROVIDER_NAME="My Provider"

bash ~/.gemini/config/plugins/byom-connector/scripts/setup-byom.sh`,
  },
  windows: {
    shell: "powershell",
    filename: "setup-byom.ps1",
    clone:
      'git clone https://github.com/CVSCharan/byom-connector.git `\n  "$env:USERPROFILE\\.gemini\\config\\plugins\\byom-connector"',
    connect: `$env:PROVIDER_BASE_URL = "https://your-provider.com/v1"
$env:PROVIDER_API_KEY  = "YOUR_API_KEY"
$env:PROVIDER_ID       = "myprovider"
$env:PROVIDER_NAME     = "My Provider"

& "$env:USERPROFILE\\.gemini\\config\\plugins\\byom-connector\\scripts\\setup-byom.ps1"`,
  },
};

const MANUAL_VERIFY = `agy-byom verify
agy-byom test-tools --provider myprovider --model <model-id> --json`;

const ADVANCED_COMMANDS = `# Hide an incompatible model from the picker
agy-byom settings --hide <provider>/<model> --sync

# Remove all BYOM-synced entries from Antigravity
agy-byom sync-antigravity --remove`;

export function InstallationWorkspace() {
  const [platform, setPlatform] = useState<Platform>("unix");
  const [activeStep, setActiveStep] = useState<StepId>("install");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const cfg = COMMANDS[platform];

  return (
    <div className="rounded-2xl border border-zinc-800/80 bg-[var(--color-panel)] p-4 sm:p-6 shadow-xl shadow-black/30">
      {/* Top bar: Platform tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-800/70 pb-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
            Guided installation
          </p>
          <h3 className="mt-1 text-lg font-semibold text-zinc-100">
            Connect your first model
          </h3>
        </div>

        <div
          role="tablist"
          aria-label="Operating system"
          className="inline-flex self-start rounded-lg border border-zinc-800 bg-zinc-950 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={platform === "unix"}
            onClick={() => setPlatform("unix")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              platform === "unix"
                ? "bg-violet-600 text-white"
                : "text-zinc-400 hover:text-zinc-100"
            }`}
          >
            macOS / Linux
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={platform === "windows"}
            onClick={() => setPlatform("windows")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              platform === "windows"
                ? "bg-violet-600 text-white"
                : "text-zinc-400 hover:text-zinc-100"
            }`}
          >
            Windows
          </button>
        </div>
      </div>

      {/* Workspace grid: Step Navigator + Wide Command Panel */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12 items-start">
        <nav aria-label="Installation steps" className="lg:col-span-4 grid gap-2 min-w-0">
          {STEPS.map((step) => {
            const isActive = activeStep === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(step.id)}
                aria-current={isActive ? "step" : undefined}
                className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                  isActive
                    ? "border-violet-500/50 bg-violet-500/10"
                    : "border-zinc-800/70 bg-zinc-950/60 hover:border-zinc-700"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`font-mono text-xs font-semibold ${
                      isActive ? "text-violet-300" : "text-zinc-400"
                    }`}
                  >
                    {step.number}
                  </span>
                  <span className="text-sm font-semibold text-zinc-100">{step.title}</span>
                </div>
                <p className="mt-1 text-xs text-zinc-400">{step.summary}</p>
              </button>
            );
          })}
        </nav>

        <div className="lg:col-span-8 min-w-0 space-y-4">
          {activeStep === "prereqs" && (
            <div className="rounded-xl border border-zinc-800/70 bg-zinc-950/70 p-5 space-y-4">
              <h4 className="text-base font-semibold text-zinc-100">
                Check prerequisites before installing
              </h4>
              <ul className="space-y-2.5 text-sm text-zinc-300 list-disc pl-5">
                <li>
                  <strong className="text-zinc-100">Google Antigravity</strong> (App, IDE, or CLI)
                  installed locally.
                </li>
                <li>
                  <strong className="text-zinc-100">Git</strong> and{" "}
                  <strong className="text-zinc-100">Node.js 18+</strong> (used to run{" "}
                  <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-xs">
                    npx agy-byom@latest
                  </code>
                  ).
                </li>
                <li>
                  An OpenAI-compatible <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-xs">/v1</code>{" "}
                  Base URL and API key. Keep your key in your local environment; never paste it into
                  this website.
                </li>
              </ul>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep("install")}
                  className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-700"
                >
                  Next: Install connector →
                </button>
              </div>
            </div>
          )}

          {activeStep === "install" && (
            <div className="space-y-4">
              <p className="text-sm text-zinc-300">
                Clone the repository into your local Antigravity plugins directory ({cfg.shell}):
              </p>
              <CodeBlock code={cfg.clone} filename={cfg.shell} />
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-zinc-800/70 bg-zinc-950/60 px-4 py-3 text-xs text-zinc-400">
                <span>Expected: directory created with plugin.json, scripts/, and skills/.</span>
                <button
                  type="button"
                  onClick={() => setActiveStep("connect")}
                  className="self-start sm:self-auto font-semibold text-cyan-300 hover:underline"
                >
                  Next: Connect provider →
                </button>
              </div>
            </div>
          )}

          {activeStep === "connect" && (
            <div className="space-y-4">
              <p className="text-sm text-zinc-300">
                Set your endpoint placeholders in your local shell and run{" "}
                <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-xs text-zinc-200">
                  {cfg.filename}
                </code>
                :
              </p>
              <CodeBlock code={cfg.connect} filename={cfg.filename} />
              <div className="rounded-xl border border-zinc-800/70 bg-zinc-950/60 p-4 text-xs leading-relaxed text-zinc-400 space-y-1.5">
                <p>
                  <strong className="text-zinc-200">What the script runs automatically:</strong>{" "}
                  queries <code className="font-mono text-zinc-300">GET /models</code>, skips
                  entries with <code className="font-mono text-zinc-300">streaming: false</code> or{" "}
                  <code className="font-mono text-zinc-300">tool_selection_only: true</code>,
                  registers the provider via{" "}
                  <code className="font-mono text-zinc-300">agy-byom add-provider --api-key-env</code>,
                  syncs with <code className="font-mono text-zinc-300">--unlock-orchestrator</code>,
                  and runs <code className="font-mono text-zinc-300">agy-byom doctor --json</code>.
                </p>
                <p>
                  <strong className="text-zinc-200">Credential note:</strong> The plugin repo stores
                  zero secrets; <code className="font-mono text-zinc-300">agy-byom</code> stores
                  your provider configuration locally on your machine.
                </p>
              </div>
            </div>
          )}

          {activeStep === "verify" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-4 text-sm text-zinc-200">
                <p className="font-semibold text-zinc-100">Restart Antigravity completely</p>
                <p className="mt-1 text-zinc-300">
                  Quit Antigravity (<kbd className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-xs">Cmd + Q</kbd> on
                  macOS, or close all windows on Windows/Linux) and reopen it so the model picker
                  loads your synced models.
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-sm text-zinc-300">
                  Optional manual verification (not run automatically by the setup script):
                </p>
                <CodeBlock code={MANUAL_VERIFY} filename="verify" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                <span>
                  Models missing or HTTP 401/503?{" "}
                  <Link href="/docs/troubleshooting" className="text-cyan-300 hover:underline">
                    See troubleshooting →
                  </Link>
                </span>
                <button
                  type="button"
                  onClick={() => setShowAdvanced((v) => !v)}
                  aria-expanded={showAdvanced}
                  className="font-mono text-zinc-300 hover:text-cyan-300"
                >
                  {showAdvanced ? "Hide advanced & uninstall" : "Show advanced & uninstall"}
                </button>
              </div>

              {showAdvanced && (
                <div className="pt-1">
                  <CodeBlock code={ADVANCED_COMMANDS} filename="advanced" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
