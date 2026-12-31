import Link from "next/link";

export const DOCS_NAV = [
  { href: "/docs", label: "Overview" },
  { href: "/docs/getting-started", label: "Getting started" },
  { href: "/docs/providers", label: "Providers" },
  { href: "/docs/troubleshooting", label: "Troubleshooting" },
  { href: "/changelog", label: "Changelog" },
  { href: "/privacy", label: "Privacy & credentials" },
  { href: "/support", label: "Support" },
] as const;

export function DocsLayout({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 py-12 lg:flex-row">
      <aside className="lg:w-56 lg:shrink-0">
        <nav aria-label="Documentation" className="lg:sticky lg:top-20">
          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-zinc-500">
            Documentation
          </p>
          <ul className="flex flex-row flex-wrap gap-1 lg:flex-col">
            {DOCS_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block whitespace-nowrap rounded-md px-3 py-1.5 text-sm text-zinc-400 transition-colors hover:bg-white/5 hover:text-zinc-100"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <article className="min-w-0 flex-1 max-w-3xl">
        <header className="mb-8 border-b border-white/[0.06] pb-6">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-50">{title}</h1>
          {description ? (
            <p className="mt-3 text-lg text-zinc-400">{description}</p>
          ) : null}
        </header>
        <div className="space-y-8">{children}</div>
      </article>
    </div>
  );
}

export function Prose({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="prose-layout">{children}</div>;
}
