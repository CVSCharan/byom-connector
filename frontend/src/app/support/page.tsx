import type { Metadata } from "next";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Support",
  description: "Get help with BYOM Connector via GitHub issues and documentation.",
  alternates: { canonical: "https://byom-connector.charan-cvs.dev/support" },
};

export default function SupportPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Support</h1>
        <p className="mt-3 text-lg text-zinc-400">
          BYOM Connector is an open-source community plugin maintained by cvsthra.
        </p>

        <div className="mt-10 space-y-8">
          <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-lg font-semibold text-zinc-100">GitHub Issues</h2>
            <p className="mt-2 text-zinc-400">
              Report bugs, ask questions, or request features on the repository issue tracker.
            </p>
            <a
              href="https://github.com/CVSCharan/byom-connector/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-700"
            >
              Open GitHub Issues
            </a>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-zinc-100">Documentation</h2>
            <ul className="mt-3 space-y-2 text-zinc-400">
              <li>
                <a href="/docs/getting-started" className="text-cyan-300 underline-offset-4 hover:underline">
                  Getting started
                </a>{" "}
                — installation and first-time setup.
              </li>
              <li>
                <a href="/docs/providers" className="text-cyan-300 underline-offset-4 hover:underline">
                  Providers
                </a>{" "}
                — connecting your endpoint and diagnostics.
              </li>
              <li>
                <a href="/docs/troubleshooting" className="text-cyan-300 underline-offset-4 hover:underline">
                  Troubleshooting
                </a>{" "}
                — common issues.
              </li>
            </ul>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
