import Link from "next/link";
import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { Faq } from "@/components/Faq";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "BYOM Connector — Your models. Your keys. Your rules. | cvsthra",
  description:
    "Use your preferred AI models in Google Antigravity. Connect any OpenAI-compatible /v1 endpoint via agy-byom, verify streaming and tool-calling, and sync models locally.",
  alternates: {
    canonical: "https://byom-connector.charan-cvs.dev",
  },
  openGraph: {
    title: "BYOM Connector — Your models. Your keys. Your rules. | cvsthra",
    description:
      "Connect your OpenAI-compatible /v1 endpoint to Google Antigravity. Local credentials, capability filtering, and agy-byom verification.",
    url: "https://byom-connector.charan-cvs.dev",
    siteName: "BYOM Connector",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BYOM Connector — Your models. Your keys. Your rules. | cvsthra",
    description:
      "Connect your OpenAI-compatible /v1 endpoint to Google Antigravity. Local credentials, capability filtering, and agy-byom verification.",
  },
};

const GITHUB_URL = "https://github.com/CVSCharan/byom-connector";

const ARCH_STEPS = [
  {
    step: "01",
    title: "Connect with credentials",
    detail:
      "Provide your provider Base URL and API key. The plugin reads them from environment variables and never writes them into the repository.",
    code: 'export PROVIDER_BASE_URL="https://api.example.com/v1"\nexport PROVIDER_API_KEY="YOUR_API_KEY"',
  },
  {
    step: "02",
    title: "Discover & filter models",
    detail:
      "GET <BASE_URL>/models with a Bearer token. Models marked streaming: false or tool_selection_only: true are skipped.",
    code: 'curl -fsS "$PROVIDER_BASE_URL/models" \\\n  -H "Authorization: Bearer $PROVIDER_API_KEY"',
  },
  {
    step: "03",
    title: "Register, verify & sync",
    detail:
      "agy-byom registers the provider, verifies gateway health and tool-calling, and syncs compatible models into Antigravity.",
    code: "agy-byom add-provider \\\n  --id myprovider --name \"My Provider\" \\\n  --api openai-compatible --auth bearer \\\n  --base-url \"$PROVIDER_BASE_URL\" \\\n  --api-key-env BYOM_PROVIDER_KEY \\\n  --model \"<model-ids>\" --sync\n\nagy-byom sync-antigravity --unlock-orchestrator",
  },
];

const FEATURES = [
  {
    title: "Local credentials only",
    body: "The plugin stores no API keys or .env files. Your key stays in your shell environment and passes directly to agy-byom.",
  },
  {
    title: "Capability-filtered discovery",
    body: "Queries GET /models and skips entries flagged streaming: false or tool_selection_only: true before syncing.",
  },
  {
    title: "macOS, Linux & Windows",
    body: "Includes bash and PowerShell setup scripts plus a SKILL.md workflow you can trigger directly inside Antigravity.",
  },
  {
    title: "Built-in verification",
    body: "Runs agy-byom doctor, verify, and test-tools so you know streaming and tool-calling work before switching models.",
  },
];

const INSTALL_COMMANDS = [
  {
    label: "1. Clone the plugin",
    filename: "install.sh",
    code: "git clone https://github.com/CVSCharan/byom-connector.git \\\n  ~/.gemini/config/plugins/byom-connector",
  },
  {
    label: "2. Connect a provider",
    filename: "connect.sh",
    code: 'export PROVIDER_BASE_URL="https://your-provider.com/v1"\nexport PROVIDER_API_KEY="YOUR_API_KEY"\nexport PROVIDER_ID="myprovider"\nexport PROVIDER_NAME="My Provider"\n\nbash ~/.gemini/config/plugins/byom-connector/scripts/setup-byom.sh',
  },
  {
    label: "3. Restart Antigravity",
    filename: "next-step",
    code: "# Quit Antigravity completely and reopen it\n# so the model picker loads your synced models.",
  },
];

const PROVIDER_EXAMPLES = [
  {
    name: "OpenAI-compatible gateways",
    detail: "Direct /v1 endpoints and self-hosted gateways",
  },
  {
    name: "Local model servers",
    detail: "Any local server exposing /v1/models over HTTP",
  },
  {
    name: "Custom / relay endpoints",
    detail: "Any endpoint you configure with a Base URL + key",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section
          className="relative overflow-hidden px-5 pt-20 pb-24 sm:pt-24 sm:pb-28 max-w-6xl mx-auto"
          aria-labelledby="hero-heading"
        >
          {/* Abstract accent shapes */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/5 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70" aria-hidden="true" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-cyan-500/5 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70" aria-hidden="true" />

          <div className="mx-auto text-center">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 font-mono text-xs text-violet-400">
              <span className="h-2 w-2 rounded-full bg-violet-400" aria-hidden="true" />
              Built for Google Antigravity · cvsthra
            </p>

            <h1
              id="hero-heading"
              className="mb-6 text-5xl font-extrabold tracking-tight text-[var(--color-ink)] sm:text-6xl lg:text-7xl"
            >
              Your models.{" "}
              <span className="block bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                Your keys.
              </span>
              Your rules.
            </h1>

            <p className="mx-auto mb-10 max-w-2xl text-base text-zinc-400 sm:text-lg leading-relaxed">
              Use your preferred AI models in Antigravity. Connect any OpenAI-compatible{" "}
              <code className="rounded bg-[var(--color-surface)] px-2 py-1.5 font-mono text-[0.875em] text-zinc-300">
                /v1
              </code>{" "}
              endpoint via{" "}
              <a
                href="https://github.com/minhdevtry/agy-byom"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 text-violet-400 hover:text-violet-300 transition-colors"
              >
                agy-byom
              </a>
              , verify model compatibility, and start coding.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-6">
              <Link
                href="/docs/getting-started"
                className="inline-flex items-center gap-2.5 rounded-lg bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet"
              >
                Get started
              </Link>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-lg border border-zinc-700 bg-zinc-950 px-6 py-3 text-sm font-semibold text-zinc-400 transition-colors hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc"
              >
                Star on GitHub
                <svg
                  className="h-4 w-4 ml-2"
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

            <p className="mt-8 font-mono text-xs text-zinc-400">
              MIT licensed · No secrets committed · Community project, not affiliated with Google
            </p>
          </div>
        </section>

        {/* Architecture */}
        <section className="px-5 py-16 sm:py-20 border-y border-zinc-800/50" aria-labelledby="arch-heading">
          <div className="mx-auto max-w-6xl">
            <header className="mb-12 text-center">
              <p className="mb-2 font-mono text-xs uppercase tracking-widest text-violet-400">
                Architecture
              </p>
              <h2 id="arch-heading" className="text-3xl font-bold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                One connector. Your endpoint.
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-zinc-400 sm:text-base leading-relaxed">
                A simple three-stage flow: credentials in, compatible models discovered, verified
                and synced to Antigravity&apos;s model picker.
              </p>
            </header>

            <div className="grid gap-5 sm:grid-cols-3 max-w-4xl mx-auto">
              {ARCH_STEPS.map((step) => (
                <article
                  key={step.step}
                  className="rounded-2xl border border-zinc-800/50 bg-zinc-950/80 p-6 transition-colors hover:border-violet-500/30 group-hover:border-violet-500/40 min-w-0"
                >
                  <span className="font-mono text-xs text-violet-400">{step.step}</span>
                  <h3 className="mt-2 text-lg font-semibold text-zinc-200 group-hover:text-violet-400 transition-colors">{step.title}</h3>
                  <p className="mb-4 mt-2 text-sm leading-relaxed text-zinc-400">{step.detail}</p>
                  <CodeBlock code={step.code} filename="terminal" />
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Capabilities / Features */}
        <section className="px-5 py-16 sm:py-20 border-y border-zinc-800/50" aria-labelledby="features-heading">
          <div className="mx-auto max-w-6xl">
            <header className="mb-12 text-center">
              <p className="mb-2 font-mono text-xs uppercase tracking-widest text-cyan-400">
                Capabilities
              </p>
              <h2 id="features-heading" className="text-3xl font-bold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                Connect your provider. Verify your models. Start building.
              </h2>
            </header>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 max-w-5xl mx-auto">
              {FEATURES.map((f) => (
                <article
                  key={f.title}
                  className="rounded-2xl border border-zinc-800/50 bg-zinc-950/80 p-6 transition-colors hover:border-cyan-500/30 group-hover:border-cyan-500/40 min-w-0"
                >
                  <h3 className="mb-2 font-semibold text-zinc-200 group-hover:text-cyan-400 transition-colors">{f.title}</h3>
                  <p className="text-sm leading-relaxed text-zinc-400">{f.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Provider Compatibility */}
        <section className="px-5 py-16 sm:py-20 border-y border-zinc-800/50" aria-labelledby="providers-heading">
          <div className="mx-auto max-w-6xl">
            <header className="mb-12 text-center">
              <p className="mb-2 font-mono text-xs uppercase tracking-widest text-violet-400">
                Compatibility
              </p>
              <h2 id="providers-heading" className="text-3xl font-bold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                Any OpenAI-compatible /v1 provider
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-zinc-400 sm:text-base leading-relaxed">
                BYOM Connector is provider-agnostic: it discovers models from your endpoint&apos;s
                <code className="rounded bg-[var(--color-surface)] px-1.5 py-0.5 font-mono text-[0.875em] text-zinc-300">
                  /models
                </code>
                response rather than shipping a fixed list. Compatibility depends on your provider
                supporting streaming and tool-calling.
              </p>
            </header>

            <div className="grid gap-4 sm:grid-cols-3 max-w-5xl mx-auto">
              {PROVIDER_EXAMPLES.map((p) => (
                <article
                  key={p.name}
                  className="rounded-xl border border-zinc-800/50 bg-zinc-950/80 p-6 text-center min-w-0"
                >
                  <h3 className="font-semibold text-zinc-200">{p.name}</h3>
                  <p className="mt-2 text-sm text-zinc-400">{p.detail}</p>
                </article>
              ))}
            </div>
            <p className="mt-6 text-center text-xs text-zinc-400">
              No provider endorsements are implied. Verify your provider supports streaming +
              tool-calling with{" "}
              <code className="rounded bg-[var(--color-surface)] px-1.5 py-0.5 font-mono text-zinc-300">
                agy-byom test-tools
              </code>
              .
            </p>
          </div>
        </section>

        {/* Installation */}
        <section className="px-5 py-16 sm:py-20 border-y border-zinc-800/50" aria-labelledby="install-heading">
          <div className="mx-auto max-w-6xl">
            <header className="mb-12 text-center">
              <p className="mb-2 font-mono text-xs uppercase tracking-widest text-cyan-400">
                Quick start
              </p>
              <h2 id="install-heading" className="text-3xl font-bold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                Three steps to bring your models in
              </h2>
            </header>

            <div className="grid gap-6 lg:grid-cols-3 max-w-5xl mx-auto">
              {INSTALL_COMMANDS.map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-zinc-800/50 bg-zinc-950/80 p-6 min-w-0"
                >
                  <h3 className="mb-4 font-semibold text-zinc-400">{s.label}</h3>
                  <CodeBlock code={s.code} filename={s.filename} />
                </div>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link
                href="/docs/getting-started"
                className="text-sm font-medium text-violet-400 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet"
              >
                Read the full installation guide →
              </Link>
            </div>
          </div>
        </section>

        {/* Product demonstration */}
        <section className="px-5 py-16 sm:py-20 border-y border-zinc-800/50" aria-labelledby="demo-heading">
          <div className="mx-auto max-w-6xl">
            <header className="mb-12 text-center">
              <p className="mb-2 font-mono text-xs uppercase tracking-widest text-violet-400">
                Workflow
              </p>
              <h2 id="demo-heading" className="text-3xl font-bold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                Plugin in action
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-zinc-400 sm:text-base leading-relaxed">
                Illustrative terminal walkthrough of{" "}
                <code className="rounded bg-[var(--color-surface)] px-1.5 py-0.5 font-mono text-[0.875em] text-zinc-300">
                  setup-byom.sh
                </code>{" "}
                discovering models, registering the endpoint with agy-byom, and checking gateway health.
              </p>
            </header>

            <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-7 min-w-0">
                <div className="overflow-x-auto rounded-2xl border border-violet-500/30 bg-[var(--color-panel)] shadow-xl shadow-violet-950/20">
                  <div className="flex items-center justify-between border-b border-zinc-800/60 bg-zinc-950/70 px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" aria-hidden="true" />
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" aria-hidden="true" />
                      <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" aria-hidden="true" />
                      <span className="ml-2 font-mono text-xs text-zinc-400">
                        setup-byom.sh — illustrative session
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-cyan-400">127.0.0.1:24180</span>
                  </div>
                  <pre className="p-5 font-mono text-[13px] leading-relaxed text-zinc-300">
                    <code>{`$ bash ~/.gemini/config/plugins/byom-connector/scripts/setup-byom.sh
==> Checking https://api.example.com/v1/models...
==> Filtered 3 streaming, tool-capable models (skipped 1 non-streaming)
==> Registering provider "myprovider" via agy-byom add-provider...
==> Syncing models to Antigravity (--unlock-orchestrator)...
==> Running agy-byom doctor --json... OK
==> Done! Restart Antigravity to see your synced models.

$ agy-byom test-tools --provider myprovider --model <model-id> --json
{ "status": "ok", "streaming": true, "tool_calling": true }`}</code>
                  </pre>
                </div>
              </div>

              <div className="lg:col-span-5 grid gap-3 min-w-0">
                {[
                  {
                    step: "01",
                    title: "Read credentials from env",
                    desc: "PROVIDER_BASE_URL and PROVIDER_API_KEY stay in your shell; nothing is written to the plugin directory.",
                  },
                  {
                    step: "02",
                    title: "Filter /models response",
                    desc: "Excludes entries with streaming: false or tool_selection_only: true before registration.",
                  },
                  {
                    step: "03",
                    title: "Register & unlock Orchestrator",
                    desc: "Calls agy-byom add-provider --api-key-env and agy-byom sync-antigravity.",
                  },
                  {
                    step: "04",
                    title: "Verify before using",
                    desc: "agy-byom doctor and test-tools confirm gateway health and tool-calling behavior.",
                  },
                ].map((item) => (
                  <article
                    key={item.step}
                    className="rounded-xl border border-zinc-800/60 bg-zinc-950/80 p-4 transition-colors hover:border-violet-500/30 min-w-0"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-violet-400">
                        {item.step}
                      </span>
                      <h3 className="text-sm font-semibold text-zinc-200">{item.title}</h3>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{item.desc}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="px-5 py-16 sm:py-20 border-y border-zinc-800/50" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-3xl">
            <header className="mb-12 text-center">
              <p className="mb-2 font-mono text-xs uppercase tracking-widest text-violet-400">FAQ</p>
              <h2 id="faq-heading" className="text-3xl font-bold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                Common questions
              </h2>
            </header>
            <Faq />
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 py-16 sm:py-24" aria-labelledby="cta-heading">
          <div className="mx-auto max-w-4xl rounded-3xl border border-violet-500/30 bg-violet-500/5 p-8 sm:p-12 text-center">
            <h2 id="cta-heading" className="mb-4 text-3xl font-bold tracking-tight text-[var(--color-ink)] sm:text-4xl">
              Bring your own models to Antigravity
            </h2>
            <p className="mx-auto mb-8 max-w-xl text-zinc-400 sm:text-base leading-relaxed">
              Install the plugin, point it at your provider, and sync your models in minutes.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-6">
              <Link
                href="/docs/getting-started"
                className="inline-flex items-center gap-2.5 rounded-lg bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet"
              >
                Get started
              </Link>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-lg border border-zinc-700 bg-zinc-950 px-6 py-3 text-sm font-semibold text-zinc-400 transition-colors hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc"
              >
                Star on GitHub
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}