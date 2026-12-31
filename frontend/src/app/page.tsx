import Link from "next/link";
import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { Faq } from "@/components/Faq";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Your models. Your keys. Your rules.",
  description:
    "BYOM Connector is a portable, zero-secret Antigravity plugin by cvsthra that connects any OpenAI-compatible /v1 provider to Google Antigravity via agy-byom.",
  alternates: {
    canonical: "https://byom-connector.charan-cvs.dev",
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
    title: "Zero-secret plugin",
    body: "No API keys live in plugin files. Keys travel through environment variables passed to agy-byom.",
  },
  {
    title: "Capability-aware discovery",
    body: "Models are filtered on streaming and tool-selection capabilities so broken endpoints don't pollute your picker.",
  },
  {
    title: "Cross-platform setup",
    body: "First-class macOS/Linux bash and Windows PowerShell setup scripts, plus an agent-driven workflow via SKILL.md.",
  },
  {
    title: "Verification built in",
    body: "agy-byom doctor, verify, and test-tools steps confirm gateway health and tool-calling before you rely on a model.",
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
          className="relative overflow-hidden px-5 pb-20 pt-16 sm:pb-28 sm:pt-24"
          aria-labelledby="hero-heading"
        >
          <div className="absolute inset-0 -z-10 bg-grid" aria-hidden="true" />
          <div className="absolute inset-0 -z-10 aurora" aria-hidden="true" />

          <div className="mx-auto max-w-4xl text-center">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1 font-mono text-xs text-violet-300">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400" aria-hidden="true" />
              Built for Google Antigravity · by cvsthra
            </p>

            <h1
              id="hero-heading"
              className="mb-6 text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl lg:text-6xl"
            >
              Your models. Your keys.{" "}
              <span className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">
                Your rules.
              </span>
            </h1>

            <p className="mx-auto mb-10 max-w-2xl text-lg text-zinc-400 sm:text-xl">
              BYOM Connector is a portable, zero-secret Antigravity plugin that connects any
              OpenAI-compatible{" "}
              <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[0.9em] text-zinc-200">
                /v1
              </code>{" "}
              provider to Google Antigravity using{" "}
              <a
                href="https://github.com/minhdevtry/agy-byom"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 underline-offset-4 hover:underline"
              >
                agy-byom
              </a>
              .
            </p>

            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/docs/getting-started"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-400"
              >
                Get started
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
              </Link>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-zinc-100 transition-colors hover:bg-white/10"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.35.78 1.05.78 2.12v3.14c0 .3.21.66.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                </svg>
                GitHub
              </a>
            </div>

            <p className="mt-8 font-mono text-xs text-zinc-500">
              MIT licensed · No secrets committed · Community project, not affiliated with Google
            </p>
          </div>
        </section>

        {/* Architecture */}
        <section className="px-5 py-16" aria-labelledby="arch-heading">
          <div className="mx-auto max-w-6xl">
            <header className="mb-12 text-center">
              <p className="mb-2 font-mono text-xs uppercase tracking-widest text-violet-300">
                Architecture
              </p>
              <h2 id="arch-heading" className="text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
                One connector. Your endpoint.
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-zinc-400">
                A simple three-stage flow: credentials in, compatible models discovered, verified
                and synced to Antigravity&apos;s model picker.
              </p>
            </header>

            <div className="grid gap-6 sm:grid-cols-3">
              {ARCH_STEPS.map((step) => (
                <article
                  key={step.step}
                  className="rounded-2xl border border-white/10 bg-[#0c0d12]/60 p-6 transition-colors hover:border-violet-400/30"
                >
                  <span className="font-mono text-xs text-violet-300">{step.step}</span>
                  <h3 className="mt-2 text-lg font-semibold text-zinc-100">{step.title}</h3>
                  <p className="mb-4 mt-2 text-sm leading-relaxed text-zinc-400">{step.detail}</p>
                  <CodeBlock code={step.code} filename="terminal" />
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="px-5 py-16" aria-labelledby="features-heading">
          <div className="mx-auto max-w-6xl">
            <header className="mb-12 text-center">
              <p className="mb-2 font-mono text-xs uppercase tracking-widest text-cyan-300">
                Capabilities
              </p>
              <h2 id="features-heading" className="text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
                Engineered for the basics, done right
              </h2>
            </header>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((f) => (
                <article
                  key={f.title}
                  className="rounded-2xl border border-white/10 bg-[#0c0d12]/60 p-6 transition-colors hover:border-cyan-400/30"
                >
                  <h3 className="mb-2 font-semibold text-zinc-100">{f.title}</h3>
                  <p className="text-sm leading-relaxed text-zinc-400">{f.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Providers */}
        <section className="px-5 py-16" aria-labelledby="providers-heading">
          <div className="mx-auto max-w-6xl">
            <header className="mb-12 text-center">
              <p className="mb-2 font-mono text-xs uppercase tracking-widest text-violet-300">
                Compatibility
              </p>
              <h2 id="providers-heading" className="text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
                Any OpenAI-compatible /v1 provider
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-zinc-400">
                BYOM Connector is provider-agnostic: it discovers models from your endpoint&apos;s
                <code className="mx-1 rounded bg-white/5 px-1.5 py-0.5 font-mono text-[0.9em] text-zinc-200">
                  /models
                </code>
                response rather than shipping a fixed list. Compatibility depends on your provider
                supporting streaming and tool-calling.
              </p>
            </header>

            <div className="grid gap-4 sm:grid-cols-3">
              {PROVIDER_EXAMPLES.map((p) => (
                <article
                  key={p.name}
                  className="rounded-xl border border-white/10 bg-white/5 p-6 text-center"
                >
                  <h3 className="font-semibold text-zinc-100">{p.name}</h3>
                  <p className="mt-2 text-sm text-zinc-400">{p.detail}</p>
                </article>
              ))}
            </div>
            <p className="mt-6 text-center text-xs text-zinc-500">
              No provider endorsements are implied. Verify your provider supports streaming +
              tool-calling with{" "}
              <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-400">
                agy-byom test-tools
              </code>
              .
            </p>
          </div>
        </section>

        {/* Installation */}
        <section className="px-5 py-16" aria-labelledby="install-heading">
          <div className="mx-auto max-w-6xl">
            <header className="mb-12 text-center">
              <p className="mb-2 font-mono text-xs uppercase tracking-widest text-cyan-300">
                Quick start
              </p>
              <h2 id="install-heading" className="text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
                Three steps to bring your models in
              </h2>
            </header>

            <div className="grid gap-6 lg:grid-cols-3">
              {INSTALL_COMMANDS.map((s) => (
                <div key={s.label} className="rounded-2xl border border-white/10 bg-[#0c0d12]/60 p-6">
                  <h3 className="mb-4 font-semibold text-zinc-100">{s.label}</h3>
                  <CodeBlock code={s.code} filename={s.filename} />
                </div>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link
                href="/docs/getting-started"
                className="text-sm font-medium text-cyan-300 underline-offset-4 hover:underline"
              >
                Read the full installation guide →
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="px-5 py-16" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-3xl">
            <header className="mb-12 text-center">
              <p className="mb-2 font-mono text-xs uppercase tracking-widest text-violet-300">FAQ</p>
              <h2 id="faq-heading" className="text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
                Common questions
              </h2>
            </header>
            <Faq />
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 py-16" aria-labelledby="cta-heading">
          <div className="mx-auto max-w-4xl rounded-3xl border border-violet-500/30 bg-violet-500/10 p-8 text-center sm:p-12">
            <h2 id="cta-heading" className="mb-4 text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
              Bring your own models to Antigravity
            </h2>
            <p className="mx-auto mb-8 max-w-xl text-zinc-400">
              Install the plugin, point it at your provider, and sync your models in minutes.
            </p>
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/docs/getting-started"
                className="inline-flex items-center justify-center rounded-lg bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-400"
              >
                Get started
              </Link>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-zinc-100 transition-colors hover:bg-white/10"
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
