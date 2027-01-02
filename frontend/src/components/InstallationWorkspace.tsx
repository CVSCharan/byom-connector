"use client";

import { useRef, useState } from "react";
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

const PLATFORMS: { id: Platform; label: string }[] = [
  { id: "unix", label: "macOS / Linux" },
  { id: "windows", label: "Windows" },
];

const COMMANDS: Record<Platform, { clone: string; connect: string; filename: string; shell: string }> = {
  unix: {
    shell: "bash",
    filename: "setup-byom.sh",
    clone:
      'git clone "https://github.com/CVSCharan/byom-connector.git" \\\n  "$HOME/.gemini/config/plugins/byom-connector"',
    connect: `export PROVIDER_BASE_URL="https://your-provider.com/v1"
export PROVIDER_API_KEY="YOUR_API_KEY"
export PROVIDER_ID="myprovider"
export PROVIDER_NAME="My Provider"

bash "$HOME/.gemini/config/plugins/byom-connector/scripts/setup-byom.sh"`,
  },
  windows: {
    shell: "powershell",
    filename: "setup-byom.ps1",
    clone:
      'git clone "https://github.com/CVSCharan/byom-connector.git" `\n  "$env:USERPROFILE\\.gemini\\config\\plugins\\byom-connector"',
    connect: `$env:PROVIDER_BASE_URL = "https://your-provider.com/v1"
$env:PROVIDER_API_KEY  = "YOUR_API_KEY"
$env:PROVIDER_ID       = "myprovider"
$env:PROVIDER_NAME     = "My Provider"

& "$env:USERPROFILE\\.gemini\\config\\plugins\\byom-connector\\scripts\\setup-byom.ps1"`,
  },
};

const MANUAL_VERIFY = `agy-byom verify
agy-byom test-tools --provider "myprovider" --model "<model-id>" --json`;

const HIDE_MODEL_COMMAND = `agy-byom settings --hide "<provider>/<model>" --sync`;
const REMOVE_SYNC_COMMAND = `agy-byom sync-antigravity --remove`;

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      className="h-3.5 w-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      aria-hidden="true"
    >
      {direction === "left" ? (
        <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

export function InstallationWorkspace() {
  const [platform, setPlatform] = useState<Platform>("unix");
  const [activeStep, setActiveStep] = useState<StepId>("prereqs");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const tabRefs = useRef<Record<Platform, HTMLButtonElement | null>>({
    unix: null,
    windows: null,
  });
  const panelRef = useRef<HTMLDivElement | null>(null);

  const stepIndex = STEPS.findIndex((s) => s.id === activeStep);
  const cfg = COMMANDS[platform];
  const nextStep = stepIndex < STEPS.length - 1 ? STEPS[stepIndex + 1] : null;

  function selectStep(id: StepId) {
    setActiveStep(id);
    panelRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % PLATFORMS.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + PLATFORMS.length) % PLATFORMS.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = PLATFORMS.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const nextPlatform = PLATFORMS[nextIndex].id;
      setPlatform(nextPlatform);
      tabRefs.current[nextPlatform]?.focus();
    }
  }

  return (
    <div className="rounded-2xl border border-zinc-800/80 bg-[var(--color-panel)] p-4 sm:p-6 shadow-xl shadow-black/30">
      {/* Top bar: Platform tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-800/70 pb-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
            Step {stepIndex + 1} of {STEPS.length} · Guided installation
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
          {PLATFORMS.map((item, idx) => {
            const selected = platform === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[item.id] = el;
                }}
                id={`tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="install-os-tabpanel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setPlatform(item.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  selected
                    ? "bg-violet-600 text-white"
                    : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Workspace grid: Left-rail Step Navigator + Wide Command Panel */}
      <div
        id="install-os-tabpanel"
        role="tabpanel"
        aria-labelledby={`tab-${platform}`}
        className="mt-5 grid gap-5 lg:grid-cols-12 items-start"
      >
        <nav aria-label="Installation steps" className="lg:col-span-4 space-y-1.5 min-w-0">
          {STEPS.map((step) => {
            const isActive = activeStep === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => selectStep(step.id)}
                aria-current={isActive ? "step" : undefined}
                className={`group relative w-full rounded-xl px-3.5 py-3 text-left transition-colors ${
                  isActive
                    ? "bg-violet-500/12 ring-1 ring-violet-500/40"
                    : "hover:bg-white/[0.03]"
                }`}
              >
                <span
                  className={`absolute left-0 top-2.5 bottom-2.5 w-0.5 rounded-full transition-colors ${
                    isActive ? "bg-cyan-400" : "bg-transparent group-hover:bg-zinc-700"
                  }`}
                  aria-hidden="true"
                />
                <div className="flex items-center gap-2.5">
                  <span
                    className={`font-mono text-xs font-semibold ${
                      isActive ? "text-cyan-300" : "text-zinc-400"
                    }`}
                  >
                    {step.number}
                  </span>
                  <span className={`text-sm font-semibold ${isActive ? "text-zinc-50" : "text-zinc-300"}`}>
                    {step.title}
                  </span>
                </div>
                <p className="mt-0.5 pl-6 text-xs text-zinc-400">{step.summary}</p>
              </button>
            );
          })}
        </nav>

        <div ref={panelRef} className="lg:col-span-8 min-w-0 space-y-4">
          {activeStep === "prereqs" && (
            <div className="rounded-xl border border-zinc-800/80 bg-[#0B0C11] p-5 space-y-4">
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
            </div>
          )}

          {activeStep === "install" && (
            <div className="space-y-4">
              <p className="text-sm text-zinc-300">
                Clone the repository into your local Antigravity plugins directory ({cfg.shell}):
              </p>
              <CodeBlock code={cfg.clone} filename={cfg.shell} />
              <div className="rounded-xl border border-zinc-800/70 bg-zinc-950/60 px-4 py-3 text-xs text-zinc-400">
                Expected: directory created with <code className="font-mono text-zinc-300">plugin.json</code>,{" "}
                <code className="font-mono text-zinc-300">scripts/</code>, and{" "}
                <code className="font-mono text-zinc-300">skills/</code>.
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
                  Optional manual verification (replace{" "}
                  <code className="rounded bg-white/5 px-1 py-0.5 font-mono text-xs">&quot;&lt;model-id&gt;&quot;</code>{" "}
                  with a synced model ID):
                </p>
                <CodeBlock code={MANUAL_VERIFY} filename="verify" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                <span>
                  Models missing or HTTP 401/503?{" "}
                  <Link href="/docs/troubleshooting" className="text-cyan-300 hover:underline">
                    See troubleshooting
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
                <div className="space-y-3 pt-1">
                  <div>
                    <p className="mb-1.5 text-xs font-medium text-zinc-300">
                      Hide an incompatible model from the picker
                    </p>
                    <CodeBlock code={HIDE_MODEL_COMMAND} filename="configure" />
                  </div>
                  <div>
                    <p className="mb-1.5 text-xs font-medium text-zinc-300">
                      Remove all BYOM-synced entries from Antigravity
                    </p>
                    <CodeBlock code={REMOVE_SYNC_COMMAND} filename="uninstall" />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Sleek Step Footer: Progress dots + Back / Continue */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800/70 pt-4">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {STEPS.map((s, idx) => (
                <span
                  key={s.id}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === stepIndex ? "w-5 bg-cyan-400" : "w-1.5 bg-zinc-700"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={() => selectStep(STEPS[stepIndex - 1].id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
                >
                  <ChevronIcon direction="left" />
                  Back
                </button>
              )}
              {nextStep && (
                <button
                  type="button"
                  onClick={() => selectStep(nextStep.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-700"
                >
                  Continue: {nextStep.title}
                  <ChevronIcon direction="right" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
