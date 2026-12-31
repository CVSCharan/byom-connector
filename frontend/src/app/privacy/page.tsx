import type { Metadata } from "next";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Privacy & Credentials",
  description: "How BYOM Connector handles API keys and credentials. The plugin stores no secrets.",
  alternates: { canonical: "https://byom-connector.charan-cvs.dev/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Privacy &amp; Credentials</h1>
        <p className="mt-3 text-lg text-zinc-400">
          BYOM Connector is designed to be zero-secret: no API keys or tokens are embedded in the
          plugin or this website.
        </p>

        <div className="mt-10 space-y-8 text-zinc-400">
          <section>
            <h2 className="text-lg font-semibold text-zinc-100">Where credentials go</h2>
            <p className="mt-2">
              You supply a provider Base URL and API key at setup time. They are passed to{" "}
              <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">agy-byom</code> through
              environment variables (for example{" "}
              <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">--api-key-env BYOM_PROVIDER_KEY</code>)
              and stored locally by agy-byom on your machine.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-zinc-100">What the plugin stores</h2>
            <p className="mt-2">
              The plugin repository contains no credentials, no{" "}
              <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">.env</code> files, and no
              machine-specific paths. Keys are never echoed into logs or replies.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-zinc-100">This website</h2>
            <p className="mt-2">
              The website is a static informational site and does not collect credentials or run
              tracking services. It has no backend that stores provider keys.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-zinc-100">Revoking access</h2>
            <p className="mt-2">
              Remove synced entries with{" "}
              <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-zinc-200">agy-byom sync-antigravity --remove</code> and
              rotate or revoke the key with your provider.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
