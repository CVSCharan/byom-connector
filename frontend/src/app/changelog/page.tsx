import type { Metadata } from "next";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Changelog",
  description: "Version history for BYOM Connector.",
  alternates: { canonical: "https://byom-connector.charan-cvs.dev/changelog" },
};

const RELEASES = [
  {
    version: "1.0.0",
    date: "Initial release",
    notes: [
      "Portable, zero-secret Antigravity plugin connecting any OpenAI-compatible /v1 provider via agy-byom.",
      "Model discovery with streaming and tool-capability filtering.",
      "Cross-platform setup scripts (bash and PowerShell).",
      "Agent workflow documented in skills/byom-connector/SKILL.md.",
      "Verification via agy-byom doctor, verify, and test-tools.",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Changelog</h1>
        <p className="mt-3 text-zinc-400">Version history for BYOM Connector.</p>

        <div className="mt-10 space-y-10">
          {RELEASES.map((r) => (
            <section key={r.version} className="border-l-2 border-violet-500/40 pl-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 font-mono text-xs text-violet-300">
                  v{r.version}
                </span>
                <span className="text-xs text-zinc-500">{r.date}</span>
              </div>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-zinc-400">
                {r.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
