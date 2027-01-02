"use client";

import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";

function highlightLine(line: string): React.ReactNode {
  const trimmed = line.trimStart();
  if (trimmed.startsWith("#")) {
    return <span className="text-zinc-500 italic">{line}</span>;
  }

  // Highlight $env:VAR, export VAR, or leading command
  const parts = line.split(/("[^"]*"|\$[A-Za-z0-9_:]+|--[a-z0-9-]+)/g);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('"') && part.endsWith('"')) {
      return (
        <span key={idx} className="text-emerald-300">
          {part}
        </span>
      );
    }
    if (part.startsWith("$")) {
      return (
        <span key={idx} className="text-cyan-300">
          {part}
        </span>
      );
    }
    if (part.startsWith("--")) {
      return (
        <span key={idx} className="text-violet-300">
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function CodeBlock({
  code,
  filename,
  copy = true,
}: {
  code: string;
  filename?: string;
  copy?: boolean;
}) {
  const [wrapped, setWrapped] = useState(false);
  const lines = code.split("\n");

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800/80 bg-[#0B0C11] shadow-lg shadow-black/40 ring-1 ring-white/[0.03]">
      <div className="flex items-center justify-between gap-2 border-b border-zinc-800/70 bg-zinc-950/90 px-3.5 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-2 w-2 shrink-0 rounded-full bg-cyan-400/80" aria-hidden="true" />
          <span className="font-mono text-xs text-zinc-300 truncate">{filename ?? "terminal"}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setWrapped((w) => !w)}
            aria-pressed={wrapped}
            className={`rounded-md border px-2 py-1 font-mono text-[11px] transition-colors ${
              wrapped
                ? "border-violet-500/40 bg-violet-500/15 text-violet-200"
                : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-violet-400/50 hover:text-zinc-100"
            }`}
          >
            {wrapped ? "Unwrap" : "Wrap"}
          </button>
          {copy ? <CopyButton text={code} /> : null}
        </div>
      </div>
      <div className="overflow-x-auto">
        <pre
          className={`p-4 font-mono text-[13px] leading-6 text-zinc-100 min-w-0 ${
            wrapped ? "whitespace-pre-wrap break-all" : ""
          }`}
        >
          <code>
            {lines.map((line, i) => (
              <span key={i} className="block">
                <span
                  className="mr-4 inline-block w-4 select-none text-right text-[11px] text-zinc-600"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                {highlightLine(line)}
              </span>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
