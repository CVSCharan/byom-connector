import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 py-24 text-center">
        <p className="font-mono text-sm text-violet-300">404</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-zinc-50">Page not found</h1>
        <p className="mt-4 text-zinc-400">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <div className="mt-8 flex gap-3">
          <Link
            href="/"
            className="rounded-lg bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-400"
          >
            Home
          </Link>
          <Link
            href="/docs"
            className="rounded-lg border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-zinc-100 transition-colors hover:bg-white/10"
          >
            Documentation
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
