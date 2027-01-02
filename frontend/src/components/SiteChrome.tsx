import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-2.5"
      aria-label={compact ? "BYOM Connector" : undefined}
    >
      <svg viewBox="0 0 256 256" className="h-7 w-7 shrink-0" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="navBridgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        <rect width="256" height="256" rx="52" fill="#08090D" />
        <rect x="0.5" y="0.5" width="255" height="255" rx="51.5" stroke="rgba(255,255,255,0.12)" />
        <rect x="64" y="56" width="32" height="144" rx="10" fill="url(#navBridgeGrad)" />
        <path
          d="M96 56 H148 A36 36 0 0 1 148 128 H96"
          stroke="url(#navBridgeGrad)"
          strokeWidth="24"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M96 128 H156 A36 36 0 0 1 156 200 H96"
          stroke="url(#navBridgeGrad)"
          strokeWidth="24"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M128 84 V172"
          stroke="#22D3EE"
          strokeWidth="6"
          strokeDasharray="6 10"
          strokeLinecap="round"
        />
      </svg>
      {!compact && (
        <span className="text-xs sm:text-sm font-semibold tracking-tight text-zinc-100 whitespace-nowrap">
          BYOM Connector
          <span className="ml-2 hidden font-mono text-[10px] font-normal text-zinc-400 sm:inline">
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
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-1.5 px-3 sm:px-5">
        <Logo />
        <nav className="flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm text-zinc-300" aria-label="Primary">
          <Link href="/docs" className="rounded-md px-2 py-1.5 transition-colors hover:bg-zinc-800/50 hover:text-zinc-100 sm:px-3">
            Docs
          </Link>
          <Link href="/docs/getting-started" className="hidden rounded-md px-3 py-1.5 transition-colors hover:bg-zinc-800/50 hover:text-zinc-100 sm:block">
            Install
          </Link>
          <Link href="/changelog" className="hidden rounded-md px-3 py-1.5 transition-colors hover:bg-zinc-800/50 hover:text-zinc-100 md:block">
            Changelog
          </Link>
          <a
            href="https://github.com/CVSCharan/byom-connector"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-md px-3 py-1.5 transition-colors hover:bg-zinc-800/50 hover:text-zinc-100 sm:block"
          >
            GitHub
          </a>
          <Link
            href="/docs/getting-started"
            className="ml-0.5 sm:ml-2 whitespace-nowrap rounded-lg bg-violet-600 px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-violet-700"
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
          <p className="mt-3 max-w-xs text-sm text-zinc-400">
            Connect any OpenAI-compatible /v1 endpoint to Google Antigravity via agy-byom.
            Your keys stay local.
          </p>
        </div>
        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest text-zinc-400">Product</h3>
          <ul className="mt-4 space-y-2 text-sm text-zinc-400">
            <li><Link href="/docs/getting-started" className="hover:text-zinc-200">Getting started</Link></li>
            <li><Link href="/docs/providers" className="hover:text-zinc-200">Providers</Link></li>
            <li><Link href="/docs/troubleshooting" className="hover:text-zinc-200">Troubleshooting</Link></li>
            <li><Link href="/changelog" className="hover:text-zinc-200">Changelog</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest text-zinc-400">Open source</h3>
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
            <li><Link href="/support" className="hover:text-zinc-200">Support</Link></li>
            <li><Link href="/privacy" className="hover:text-zinc-200">Privacy & credentials</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest text-zinc-400">Built by</h3>
          <p className="mt-4 text-sm text-zinc-300">
            <span className="font-medium text-zinc-100">cvsthra</span>
            <br />
            <span className="text-zinc-400">Community plugin for Google Antigravity.</span>
          </p>
        </div>
      </div>
      <div className="border-t border-zinc-800/50">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 cvsthra. BYOM Connector is an independent community project and is not officially affiliated with or endorsed by Google.</p>
          <p className="font-mono text-zinc-400">byom-connector.charan-cvs.dev</p>
        </div>
      </div>
    </footer>
  );
}