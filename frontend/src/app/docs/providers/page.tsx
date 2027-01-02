import type { Metadata } from "next";
import Link from "next/link";
import { DocsLayout } from "@/components/DocsShell";
import { CodeBlock } from "@/components/CodeBlock";

export const metadata: Metadata = {
  title: "Providers",
  description: "How BYOM Connector discovers models from any OpenAI-compatible /v1 endpoint and filters capabilities.",
  alternates: { canonical: "https://byom-connector.charan-cvs.dev/docs/providers" },
};

const AGY_PROVIDER = `export BYOM_PROVIDER_KEY="<YOUR_API_KEY>"
agy-byom add-provider \\
  --id "<provider-id>" \\
  --name "<Provider Name>" \\
  --api openai-compatible \\
  --auth bearer \\
  --base-url "<PROVIDER_BASE_URL>" \\
  --api-key-env BYOM_PROVIDER_KEY \\
  --model "<comma-separated-model-ids>" \\
  --sync \\
  --json

agy-byom sync-antigravity --unlock-orchestrator`;

export default function ProvidersPage() {
  return (
    <DocsLayout
      title="Providers"
      description="How model discovery works, and diagnostic commands."
    >
      <section>
        <h2 className="text-xl font-semibold text-zinc-100">How model discovery works</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-zinc-400">
          <li>
            The connector queries <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">GET &lt;PROVIDER_BASE_URL&gt;/models</code>{" "}
            with <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">Authorization: Bearer &lt;PROVIDER_API_KEY&gt;</code>.
          </li>
          <li>
            Models with <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">capabilities.streaming === false</code> or{" "}
            <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">capabilities.tool_selection_only === true</code> are
            automatically skipped so incompatible endpoints do not break Antigravity&apos;s streaming chat picker.
          </li>
          <li>
            Compatible models are registered via{" "}
            <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">agy-byom add-provider --api-key-env ... --sync</code> and
            Orchestrator mode is unlocked via{" "}
            <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">agy-byom sync-antigravity --unlock-orchestrator</code>.
          </li>
        </ol>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-zinc-100">Registration command</h2>
        <div className="mt-3">
          <CodeBlock code={AGY_PROVIDER} filename="bash" />
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-zinc-100">Useful commands</h2>
        <div className="mt-3 overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-white/[0.03] text-zinc-300">
              <tr>
                <th className="px-4 py-2.5 font-medium">Task</th>
                <th className="px-4 py-2.5 font-medium">Command</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-zinc-400">
              {[
                ["Check gateway & Antigravity sync", "agy-byom doctor"],
                ["Verify models appear in picker", "agy-byom verify"],
                ["Test tool-calling on a model", 'agy-byom test-tools --provider "<id>" --model "<model>" --json'],
                ["Hide a problematic model", 'agy-byom settings --hide "<provider>/<model>" --sync'],
                ["Open BYOM Studio web UI", "Open http://127.0.0.1:24180/studio"],
                ["Remove all BYOM sync entries", "agy-byom sync-antigravity --remove"],
              ].map(([task, cmd]) => (
                <tr key={task}>
                  <td className="px-4 py-2.5">{task}</td>
                  <td className="px-4 py-2.5 font-mono text-[13px] text-zinc-300">{cmd}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-zinc-100">Compatibility notes</h2>
        <p className="mt-2 text-zinc-400">
          No specific providers or models are bundled or verified by this plugin. Any endpoint that
          implements an OpenAI-compatible <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">/models</code> and{" "}
          <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">/chat/completions</code> surface with streaming
          and tool-calling can work. Always validate with <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">agy-byom test-tools</code>{" "}
          before relying on a model.
        </p>
      </section>

      <nav className="flex justify-between border-t border-white/[0.06] pt-6 text-sm">
        <Link href="/docs/getting-started" className="text-cyan-300 underline-offset-4 hover:underline">
          ← Getting started
        </Link>
        <Link href="/docs/troubleshooting" className="text-cyan-300 underline-offset-4 hover:underline">
          Troubleshooting →
        </Link>
      </nav>
    </DocsLayout>
  );
}
