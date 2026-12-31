import type { Metadata } from "next";
import Link from "next/link";
import { DocsLayout } from "@/components/DocsShell";

export const metadata: Metadata = {
  title: "Troubleshooting",
  description: "Common issues and solutions for BYOM Connector.",
  alternates: { canonical: "https://byom-connector.charan-cvs.dev/docs/troubleshooting" },
};

export default function TroubleshootingPage() {
  return (
    <DocsLayout
      title="Troubleshooting"
      description="Common issues and fixes when connecting providers."
    >
      <section className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">
            Models don&apos;t appear in the UI picker after setup
          </h2>
          <p className="mt-2 text-zinc-400">
            Fully quit Antigravity (Cmd + Q on macOS or close all windows) and reopen it so its
            agent hub picks up the <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">agy-byom</code> gateway environment.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-100">HTTP 401/403 during /models check</h2>
          <p className="mt-2 text-zinc-400">
            Verify your API key is valid and that the Base URL ends with{" "}
            <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">/v1</code> (without a trailing slash).
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-100">HTTP 503 during test-tools</h2>
          <p className="mt-2 text-zinc-400">
            This is usually an upstream provider queue or rate limit. Retry shortly or test another
            model from the same provider.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-zinc-100">No compatible models found</h2>
          <p className="mt-2 text-zinc-400">
            The connector skips models marked <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">streaming: false</code> or{" "}
            <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">tool_selection_only: true</code>. Check the{" "}
            <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">/models</code> response from your provider to confirm it
            exposes at least one streaming, tool-capable model.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-zinc-100">Diagnostics</h2>
        <p className="mt-2 text-zinc-400">
          Run <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">agy-byom doctor</code>,{" "}
          <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">agy-byom verify</code>, and{" "}
          <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">agy-byom test-tools --provider &lt;id&gt; --model &lt;model&gt; --json</code>{" "}
          to inspect gateway health and model compatibility.
        </p>
      </section>

      <nav className="flex justify-between border-t border-white/[0.06] pt-6 text-sm">
        <Link href="/docs/providers" className="text-cyan-300 underline-offset-4 hover:underline">
          ← Providers
        </Link>
        <Link href="/support" className="text-cyan-300 underline-offset-4 hover:underline">
          Support →
        </Link>
      </nav>
    </DocsLayout>
  );
}
