import type { Metadata } from "next";
import Link from "next/link";
import { DocsLayout } from "@/components/DocsShell";
import { CodeBlock } from "@/components/CodeBlock";

export const metadata: Metadata = {
  title: "Getting Started",
  description: "Prerequisites, installation, and first-time setup for BYOM Connector.",
  alternates: { canonical: "https://byom-connector.charan-cvs.dev/docs/getting-started" },
};

const MAC_LINUX_CLONE =
  "git clone https://github.com/CVSCharan/byom-connector.git \\\n  ~/.gemini/config/plugins/byom-connector";

const WIN_CLONE =
  'git clone https://github.com/CVSCharan/byom-connector.git "$env:USERPROFILE\\.gemini\\config\\plugins\\byom-connector"';

const MAC_SETUP = `export PROVIDER_BASE_URL="https://your-provider.com/v1"
export PROVIDER_API_KEY="YOUR_API_KEY"
export PROVIDER_ID="myprovider"
export PROVIDER_NAME="My Provider"

bash ~/.gemini/config/plugins/byom-connector/scripts/setup-byom.sh`;

const WIN_SETUP = `$env:PROVIDER_BASE_URL = "https://your-provider.com/v1"
$env:PROVIDER_API_KEY  = "YOUR_API_KEY"
$env:PROVIDER_ID       = "myprovider"
$env:PROVIDER_NAME     = "My Provider"

& "$env:USERPROFILE\\.gemini\\config\\plugins\\byom-connector\\scripts\\setup-byom.ps1"`;

export default function GettingStartedPage() {
  return (
    <DocsLayout
      title="Getting Started"
      description="Prerequisites, installation, and first-time setup."
    >
      <section>
        <h2 className="text-xl font-semibold text-zinc-100">Prerequisites</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-zinc-400">
          <li>Google Antigravity (App, IDE, or CLI) installed</li>
          <li>Node.js 18+ (used to install <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">agy-byom</code> via npx)</li>
          <li>An OpenAI-compatible <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">/v1</code> Base URL and API Key</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-zinc-100">1. Install the plugin</h2>
        <p className="mt-2 text-zinc-400">macOS / Linux:</p>
        <div className="mt-3">
          <CodeBlock code={MAC_LINUX_CLONE} filename="bash" />
        </div>
        <p className="mt-4 text-zinc-400">Windows (PowerShell):</p>
        <div className="mt-3">
          <CodeBlock code={WIN_CLONE} filename="powershell" />
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-zinc-100">2. Connect a provider</h2>
        <p className="mt-2 text-zinc-400">
          Option A: Ask Antigravity directly with a prompt like:
        </p>
        <blockquote className="mt-3 border-l-2 border-violet-400 pl-4 text-zinc-300">
          Connect <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono">https://your-provider.com/v1</code> with my API key using BYOM Connector.
        </blockquote>
        <p className="mt-4 text-zinc-400">Option B: Run the setup script.</p>
        <p className="mt-3 text-zinc-400">macOS / Linux:</p>
        <div className="mt-3">
          <CodeBlock code={MAC_SETUP} filename="bash" />
        </div>
        <p className="mt-4 text-zinc-400">Windows (PowerShell):</p>
        <div className="mt-3">
          <CodeBlock code={WIN_SETUP} filename="powershell" />
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-zinc-100">3. Restart Antigravity</h2>
        <p className="mt-2 text-zinc-400">
          Quit Antigravity completely (Cmd + Q on macOS, or close all windows on Windows/Linux)
          and reopen it so the model picker loads your synced models.
        </p>
      </section>

      <nav className="flex justify-between border-t border-white/[0.06] pt-6 text-sm">
        <Link href="/docs" className="text-cyan-300 underline-offset-4 hover:underline">
          ← Documentation
        </Link>
        <Link href="/docs/providers" className="text-cyan-300 underline-offset-4 hover:underline">
          Providers →
        </Link>
      </nav>
    </DocsLayout>
  );
}
