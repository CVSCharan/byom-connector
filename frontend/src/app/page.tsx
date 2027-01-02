import Link from "next/link";
import type { Metadata } from "next";
import { Faq } from "@/components/Faq";
import { InstallationWorkspace } from "@/components/InstallationWorkspace";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "BYOM Connector — Your models. Your keys. Your rules. | cvsthra",
  description:
    "Connect your own OpenAI-compatible /v1 AI models to Google Antigravity via agy-byom. Discover, filter, verify, and sync models locally.",
  alternates: {
    canonical: "https://byom-connector.charan-cvs.dev",
  },
  openGraph: {
    title: "BYOM Connector — Your models. Your keys. Your rules. | cvsthra",
    description:
      "Connect your OpenAI-compatible /v1 endpoint to Google Antigravity via agy-byom. Local credentials and capability filtering.",
    url: "https://byom-connector.charan-cvs.dev",
    siteName: "BYOM Connector",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BYOM Connector — Your models. Your keys. Your rules. | cvsthra",
    description:
      "Connect your OpenAI-compatible /v1 endpoint to Google Antigravity via agy-byom. Local credentials and capability filtering.",
  },
};

const GITHUB_URL = "https://github.com/CVSCharan/byom-connector";

const ENDPOINT_REQUIREMENTS = [
  {
    name: "GET /models discovery",
    detail:
      "Queries <BASE_URL>/models with your Bearer token and skips entries marked streaming: false or tool_selection_only: true.",
  },
  {
    name: "POST /chat/completions",
    detail:
      "Required for streaming chat and tool calls inside Antigravity. Test individual models manually with agy-byom test-tools.",
  },
  {
    name: "Any self-hosted or hosted /v1",
    detail:
      "No fixed provider list or endorsements. Works with any endpoint you configure that implements OpenAI-compatible /v1 routes.",
  },
];

const ARCHITECTURE_ROLES = [
  {
    step: "01",
    title: "Plugin repository (zero secrets)",
    detail:
      "Contains setup scripts, manifest, and SKILL.md only. No API keys, tokens, or .env files are ever stored in the plugin.",
  },
  {
    step: "02",
    title: "Setup script (automated checks)",
    detail:
      "Filters /models, runs agy-byom add-provider --api-key-env, syncs with --unlock-orchestrator, and runs agy-byom doctor --json.",
  },
  {
    step: "03",
    title: "Local agy-byom gateway",
    detail:
      "Receives your key via environment variable and stores your provider config locally on your machine (127.0.0.1:24180).",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Product-led Hero + B-Bridge Connection Flow */}
        <section
          className="relative overflow-hidden px-4 sm:px-5 pt-12 pb-16 sm:pt-16 sm:pb-20 max-w-6xl mx-auto"
          aria-labelledby="hero-heading"
        >
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 min-w-0">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 font-mono text-xs text-violet-300">
                <span className="h-2 w-2 rounded-full bg-cyan-400" aria-hidden="true" />
                MIT plugin for Google Antigravity · cvsthra
              </p>

              <h1
                id="hero-heading"
                className="text-4xl font-extrabold tracking-tight text-[var(--color-ink)] sm:text-5xl lg:text-6xl leading-[1.08]"
              >
                Connect your own{" "}
                <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                  AI models
                </span>{" "}
                to Antigravity.
              </h1>

              <p className="mt-5 text-base sm:text-lg leading-relaxed text-zinc-300">
                Discover, filter, and sync models from any OpenAI-compatible{" "}
                <code className="rounded bg-[var(--color-surface)] px-1.5 py-0.5 font-mono text-[0.875em] text-zinc-200">
                  /v1
                </code>{" "}
                endpoint via{" "}
                <a
                  href="https://github.com/minhdevtry/agy-byom"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 text-cyan-300 hover:text-cyan-200"
                >
                  agy-byom
                </a>
                .
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#install"
                  className="inline-flex items-center justify-center rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-700"
                >
                  Install connector
                </a>
                <Link
                  href="/docs/getting-started"
                  className="inline-flex items-center justify-center rounded-lg border border-zinc-700 bg-zinc-950 px-5 py-3 text-sm font-semibold text-zinc-200 transition-colors hover:bg-zinc-800"
                >
                  Read docs
                </Link>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-zinc-300 hover:text-white"
                >
                  GitHub
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </div>

              <p className="mt-6 font-mono text-xs text-zinc-400">
                No secrets in repo · Independent community plugin, not affiliated with Google
              </p>
            </div>

            {/* Product-led B-Bridge Flow & Illustrative Terminal */}
            <div className="lg:col-span-6 min-w-0 space-y-4">
              {/* B-Bridge Connection Flow Diagram */}
              <div
                aria-label="Illustrative model connection flow"
                className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 rounded-2xl border border-zinc-800/80 bg-[var(--color-panel)] p-3.5"
              >
                <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/80 p-3">
                  <p className="font-mono text-[11px] text-zinc-400">01 · Endpoint</p>
                  <p className="mt-1 text-sm font-semibold text-zinc-100">OpenAI /v1</p>
                  <p className="mt-0.5 text-xs text-zinc-400">GET /models</p>
                </div>
                <div className="rounded-xl border border-violet-500/40 bg-violet-500/10 p-3">
                  <p className="font-mono text-[11px] text-violet-300">02 · B-Bridge</p>
                  <p className="mt-1 text-sm font-semibold text-zinc-100">BYOM Connector</p>
                  <p className="mt-0.5 text-xs text-zinc-300">Filter &amp; register</p>
                </div>
                <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-3">
                  <p className="font-mono text-[11px] text-cyan-300">03 · Target</p>
                  <p className="mt-1 text-sm font-semibold text-zinc-100">Antigravity</p>
                  <p className="mt-0.5 text-xs text-zinc-300">Synced model picker</p>
                </div>
              </div>

              {/* Illustrative Terminal Walkthrough */}
              <div className="overflow-x-auto rounded-2xl border border-violet-500/30 bg-[var(--color-panel)] shadow-xl shadow-violet-950/20">
                <div className="flex items-center justify-between gap-2 border-b border-zinc-800/70 bg-zinc-950/80 px-4 py-2.5">
                  <span className="font-mono text-xs text-zinc-300 truncate">
                    setup-byom.sh — illustrative session
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-cyan-300">
                    127.0.0.1:24180
                  </span>
                </div>
                <pre className="p-4 font-mono text-[12.5px] leading-relaxed text-zinc-300">
                  <code>{`$ bash ~/.gemini/config/plugins/byom-connector/scripts/setup-byom.sh
==> Checking https://api.example.com/v1/models...
==> Filtered 3 streaming models (skipped streaming: false)
==> Registering via agy-byom add-provider --api-key-env...
==> Syncing to Antigravity (--unlock-orchestrator)...
==> Running agy-byom doctor --json... OK
==> Done! Restart Antigravity to load your synced models.

$ agy-byom test-tools --provider "myprovider" --model "<model-id>" --json
{ "status": "ok", "streaming": true, "tool_calling": true }`}</code>
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* Guided Installation Workspace */}
        <section
          id="install"
          className="px-4 sm:px-5 py-14 sm:py-16 border-y border-zinc-800/60"
          aria-labelledby="install-heading"
        >
          <div className="mx-auto max-w-5xl">
            <header className="mb-8">
              <h2 id="install-heading" className="text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                Guided installation
              </h2>
              <p className="mt-2 text-sm sm:text-base text-zinc-400">
                Select your operating system and follow each step in order.
              </p>
            </header>
            <InstallationWorkspace />
          </div>
        </section>

        {/* Compatibility & Endpoint Requirements */}
        <section className="px-4 sm:px-5 py-14 sm:py-16 border-b border-zinc-800/60" aria-labelledby="providers-heading">
          <div className="mx-auto max-w-5xl">
            <header className="mb-8">
              <p className="font-mono text-xs uppercase tracking-widest text-violet-400">
                Compatibility
              </p>
              <h2 id="providers-heading" className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                Endpoint requirements
              </h2>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-400">
                BYOM Connector discovers models dynamically from your{" "}
                <code className="rounded bg-[var(--color-surface)] px-1.5 py-0.5 font-mono text-[0.875em] text-zinc-300">
                  /models
                </code>{" "}
                endpoint instead of hardcoding provider names.
              </p>
            </header>

            <div className="grid gap-4 sm:grid-cols-3">
              {ENDPOINT_REQUIREMENTS.map((p) => (
                <article
                  key={p.name}
                  className="rounded-xl border border-zinc-800/70 bg-zinc-950/70 p-5 min-w-0"
                >
                  <h3 className="font-semibold text-zinc-100">{p.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{p.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Privacy & Local Gateway Architecture */}
        <section className="px-4 sm:px-5 py-14 sm:py-16 border-b border-zinc-800/60" aria-labelledby="privacy-arch-heading">
          <div className="mx-auto max-w-5xl">
            <header className="mb-8">
              <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
                Privacy &amp; architecture
              </p>
              <h2 id="privacy-arch-heading" className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                How credentials and verification work
              </h2>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-400">
                Clear separation between the plugin files, the setup script, and the local gateway.
              </p>
            </header>

            <div className="grid gap-4 sm:grid-cols-3">
              {ARCHITECTURE_ROLES.map((item) => (
                <article
                  key={item.step}
                  className="rounded-xl border border-zinc-800/70 bg-zinc-950/70 p-5 min-w-0"
                >
                  <span className="font-mono text-xs font-semibold text-violet-400">
                    {item.step}
                  </span>
                  <h3 className="mt-2 font-semibold text-zinc-100">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.detail}</p>
                </article>
              ))}
            </div>
            <p className="mt-5 text-sm text-zinc-400">
              Read the full{" "}
              <Link href="/privacy" className="text-cyan-300 underline-offset-4 hover:underline">
                privacy &amp; credential disclosure
              </Link>
              .
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="px-4 sm:px-5 py-14 sm:py-16" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-3xl">
            <header className="mb-8 text-center">
              <p className="font-mono text-xs uppercase tracking-widest text-violet-400">FAQ</p>
              <h2 id="faq-heading" className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                Common questions
              </h2>
            </header>
            <Faq />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
