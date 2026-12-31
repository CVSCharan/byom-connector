/* 
  BYOM Connector Landing Page — trendy, professional design.
  Hero, what it does, supported models, install docs, GitHub link, footer.
*/
import Image from "next/image";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-12 bg-gradient-to-b from-zinc-50 via-white to-zinc-100 dark:from-zinc-950 dark:via-zinc-950 dark:to-zinc-900 text-zinc-900 font-sans">
      <div className="w-full max-w-4xl text-center">
        {/* Hero */}
        <section className="mb-16">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-4">
            BYOM Connector
          </h1>
          <p className="text-2xl md:text-3xl text-zinc-600 max-w-2xl mx-auto mb-8">
            Connect any OpenAI-compatible /v1 provider (Base URL + API key) to Google
            Antigravity — zero secrets, portable, model-verified.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center sm:justify-center">
            <a
              href="https://github.com/CVSCharan/byom-connector"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-zinc-100 font-medium text-sm hover:bg-zinc-800 transition-colors dark:bg-zinc-900 dark:hover:bg-zinc-700"
            >
              GitHub
              <Image
                src="/github.svg"
                alt="GitHub icon"
                width={20}
                height={20}
              />
            </a>
            <a
              href="https://vercel.com/new?repository=https://github.com/CVSCharan/byom-connector&project-name=byom-connector-web"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 text-white font-medium text-sm hover:opacity-90 transition-opacity dark:from-cyan-400 dark:to-blue-400"
            >
              Deploy on Vercel
            </a>
          </div>
        </section>

        {/* What it does */}
        <section className="mb-16 border-y border-zinc-200 dark:border-zinc-700 pb-12">
          <h2 className="text-2xl font-semibold mb-6 text-zinc-800 dark:text-zinc-200">
            What it does
          </h2>
          <ul className="list-disc list-inside text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto space-y-3">
            <li>
              Connect any OpenAI-compatible AI provider (Base URL + API key) to Antigravity
            </li>
            <li>
              Verify models and tool-calling via agy-byom gateway diagnostics
            </li>
            <li>
              Sync models to the Antigravity model picker automatically
            </li>
          </ul>
        </section>

        {/* Supported models */}
        <section className="mb-16 border-y border-zinc-200 dark:border-zinc-700 pb-12">
          <h2 className="text-2xl font-semibold mb-6 text-zinc-800 dark:text-zinc-200">
            Supported models
          </h2>
          <ul className="list-disc list-inside text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto space-y-2">
            <li>GPT-4o / GPT-4o mini</li>
            <li>Claude 3.5 Sonnet / Opus</li>
            <li>Gemini 1.5 Flash / Pro</li>
            <li>Llama 3.1 8B / 70B</li>
            <li>Any OpenAI-compatible /v1 endpoint</li>
          </ul>
        </section>

        {/* Install docs */}
        <section className="mb-16 border-y border-zinc-200 dark:border-zinc-700 pb-12">
          <h2 className="text-2xl font-semibold mb-6 text-zinc-800 dark:text-zinc-200">
            Install docs
          </h2>
          <ol className="list-ol text-zinc-600 dark:text-zinc-400 space-y-3 max-w-2xl mx-auto">
            <li>
              <code className="font-mono text-sm bg-zinc-50 dark:bg-zinc-900 rounded px-2 py-1">
                macOS / Linux:
                git clone https://github.com/CVSCharan/byom-connector.git ~/.gemini/config/plugins/byom-connector
              </code>
            </li>
            <li>
              <code className="font-mono text-sm bg-zinc-50 dark:bg-zinc-900 rounded px-2 py-1">
                Windows PowerShell:
                git clone https://github.com/CVSCharan/byom-connector.git "$env:USERPROFILE\.gemini\config\plugins\byom-connector"
              </code>
            </li>
            <li>
              Run: <code className="font-mono text-sm bg-zinc-50 dark:bg-zinc-900 rounded px-2 py-1">agy-byom doctor --json</code>
            </li>
          </ol>
        </section>
      </div>

      {/* Footer */}
      <footer className="mt-20 text-center text-zinc-500 text-sm">
        © 2026 cvsthra — BYOM Connector plugin
      </footer>
    </main>
  );
}