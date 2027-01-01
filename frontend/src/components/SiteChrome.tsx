import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="BYOM Connector home">
      <svg viewBox="0 0 128 128" className="h-7 w-7" aria-hidden="true">
        <rect x="12" y="12" width="104" height="104" rx="24" fill="#0F172A" />
        <rect x="14" y="14" width="100" height="100" rx="22" stroke="#38BDF8" strokeWidth="4" fill="none" />
        <path d="M40 46h28M40 64h48M40 82h28" stroke="#38BDF8" strokeWidth="8" strokeLinecap="round" />
        <circle cx="84" cy="46" r="8" fill="#34D399" />
        <circle cx="84" cy="82" r="8" fill="#34D399" />
      </svg>
      {!compact && (
        <span className="text-sm font-semibold tracking-tight text-zinc-200">
          BYOM Connector
          <span className="ml-2 hidden font-mono text-[10px] font-normal text-zinc-600 sm:inline">
            by cvsthra
          </span>
        </span>
      )}
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="flex items-center gap-1 text-sm text-zinc-400" aria-label="Primary">
          <Link href="/docs" className="rounded-md px-3 py-1.5 transition-colors hover:bg-zinc-800/50 hover:text-zinc-200">
            Docs
          </Link>
          <Link href="/docs/getting-started" className="hidden rounded-md px-3 py-1.5 transition-colors hover:bg-zinc-800/50 hover:text-zinc-200 sm:block">
            Install
          </Link>
          <Link href="/changelog" className="hidden rounded-md px-3 py-1.5 transition-colors hover:bg-zinc-800/50 hover:text-zinc-200 md:block">
            Changelog
          </Link>
          <a
            href="https://github.com/CVSCharan/byom-connector"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md px-3 py-1.5 transition-colors hover:bg-zinc-800/50 hover:text-zinc-200"
          >
            GitHub
          </a>
          <Link
            href="/docs/getting-started"
            className="ml-2 rounded-lg bg-violet-500 px-3.5 py-1.5 font-medium text-white transition-colors hover:bg-violet-400"
          >
            Get started
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-zinc-800/50 bg-zinc-900">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-zinc-600">
            A portable, zero-secret Antigravity plugin that connects any OpenAI-compatible
            /v1 provider to Google Antigravity via agy-byom.
          </p>
        </div>
        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest text-zinc-600">Product</h3>
          <ul className="mt-4 space-y-2 text-sm text-zinc-400">
            <li><Link href="/docs/getting-started" className="hover:text-zinc-200">Getting started</Link></li>
            <li><Link href="/docs/providers" className="hover:text-zinc-200">Providers</Link></li>
            <li><Link href="/docs/troubleshooting" className="hover:text-zinc-200">Troubleshooting</Link></li>
            <li><Link href="/changelog" className="hover:text-zinc-200">Changelog</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest text-zinc-600">Open source</h3>
          <ul className="mt-4 space-y-2 text-sm text-zinc-400">
            <li>
              <a href="https://github.com/CVSCharan/byom-connector" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-200">
                GitHub repository
              </a>
            </li>
            <li>
              <a href="https://github.com/CVSCharan/byom-connector/blob/main/LICENSE" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-200">
                MIT License
              </a>
            </li>
            <li>
              <Link href="/support" className="hover:text-zinc-200">Support</Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-zinc-200">Privacy &amp; credentials</Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest text-zinc-600">Built by</h3>
          <p className="mt-4 text-sm text-zinc-400">
            <span className="font-medium text-zinc-200">cvsthra</span>
            <br />
            <span className="text-zinc-600">Community plugin for Google Antigravity.</span>
          </p>
        </div>
      </div>
      <div className="border-t border-zinc-800/50">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 cvsthra. BYOM Connector is an independent community project and is not officially affiliated with or endorsed by Google.</p>
          <p className="font-mono">byom-connector.charan-cvs.dev</p>
        </div>
      </div>
    </footer>
  );
}