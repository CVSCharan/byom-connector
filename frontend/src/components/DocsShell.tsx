"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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
  const pathname = usePathname();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 sm:px-5 py-10 sm:py-12 lg:flex-row">
      <aside className="lg:w-56 lg:shrink-0">
        <nav aria-label="Documentation" className="lg:sticky lg:top-20">
          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-zinc-400">
            Documentation
          </p>
          <ul className="flex flex-row flex-wrap gap-1.5 lg:flex-col">
            {DOCS_NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`block whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition-colors ${
                      active
                        ? "bg-violet-500/15 font-medium text-violet-300 border border-violet-500/30"
                        : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <article className="min-w-0 flex-1 max-w-3xl">
        <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 font-mono text-xs text-zinc-400">
          <Link href="/" className="hover:text-zinc-200">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/docs" className="hover:text-zinc-200">
            Docs
          </Link>
          {pathname !== "/docs" && (
            <>
              <span aria-hidden="true">/</span>
              <span className="text-zinc-200">{title}</span>
            </>
          )}
        </nav>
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

export function Prose({ children }: { children: React.ReactNode }) {
  return <div className="prose-layout">{children}</div>;
}
