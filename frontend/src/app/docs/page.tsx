import type { Metadata } from "next";
import Link from "next/link";
import { DocsLayout } from "@/components/DocsShell";

export const metadata: Metadata = {
  title: "Documentation",
  description:
    "Documentation hub for BYOM Connector: installation, providers, troubleshooting, and credential handling.",
  alternates: { canonical: "https://byom-connector.charan-cvs.dev/docs" },
};

export default function DocsIndex() {
  return (
    <DocsLayout
      title="Documentation"
      description="Everything you need to install BYOM Connector, connect an OpenAI-compatible provider, and sync models into Google Antigravity."
    >
      <section>
        <h2 className="text-xl font-semibold text-zinc-100">What is BYOM Connector?</h2>
        <p className="mt-3 text-zinc-400">
          BYOM Connector is a portable, zero-secret Antigravity plugin that lets you connect any
          OpenAI-compatible <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">/v1</code>{" "}
          provider (Base URL + API key) to Google Antigravity using{" "}
          <a href="https://github.com/minhdevtry/agy-byom" target="_blank" rel="noopener noreferrer" className="text-cyan-300 underline-offset-4 hover:underline">
            agy-byom
          </a>
          . It discovers available models, verifies their streaming and tool-calling capabilities,
          and syncs compatible models into the Antigravity model picker.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-zinc-100">Guides</h2>
        <ul className="mt-4 space-y-3">
          <li>
            <Link href="/docs/getting-started" className="font-medium text-cyan-300 underline-offset-4 hover:underline">
              Getting started
            </Link>{" "}
            <span className="text-zinc-400">— prerequisites, installation, and first-time setup.</span>
          </li>
          <li>
            <Link href="/docs/providers" className="font-medium text-cyan-300 underline-offset-4 hover:underline">
              Providers
            </Link>{" "}
            <span className="text-zinc-400">— connecting any /v1 endpoint, model filtering, and diagnostics.</span>
          </li>
          <li>
            <Link href="/docs/troubleshooting" className="font-medium text-cyan-300 underline-offset-4 hover:underline">
              Troubleshooting
            </Link>{" "}
            <span className="text-zinc-400">— common issues and fixes.</span>
          </li>
          <li>
            <Link href="/privacy" className="font-medium text-cyan-300 underline-offset-4 hover:underline">
              Privacy &amp; credentials
            </Link>{" "}
            <span className="text-zinc-400">— how credentials are handled.</span>
          </li>
          <li>
            <Link href="/changelog" className="font-medium text-cyan-300 underline-offset-4 hover:underline">
              Changelog
            </Link>{" "}
            <span className="text-zinc-400">— version history.</span>
          </li>
          <li>
            <Link href="/support" className="font-medium text-cyan-300 underline-offset-4 hover:underline">
              Support
            </Link>{" "}
            <span className="text-zinc-400">— where to get help.</span>
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-zinc-100">Quick links</h2>
        <ul className="mt-4 space-y-2 text-zinc-400">
          <li>
            Repository:{" "}
            <a href="https://github.com/CVSCharan/byom-connector" target="_blank" rel="noopener noreferrer" className="text-cyan-300 underline-offset-4 hover:underline">
              github.com/CVSCharan/byom-connector
            </a>
          </li>
          <li>
            License:{" "}
            <a href="https://github.com/CVSCharan/byom-connector/blob/main/LICENSE" target="_blank" rel="noopener noreferrer" className="text-cyan-300 underline-offset-4 hover:underline">
              MIT
            </a>
          </li>
        </ul>
      </section>
    </DocsLayout>
  );
}
