"use client";

import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";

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

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-800/50 bg-[var(--color-surface)] shadow-sm shadow-black/20">
      <div className="flex items-center justify-between gap-2 border-b border-zinc-800/50 bg-zinc-950/50 px-4 py-2.5">
        <span className="font-mono text-xs text-zinc-400 truncate">{filename ?? "terminal"}</span>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setWrapped((w) => !w)}
            aria-pressed={wrapped}
            className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono text-[11px] text-zinc-300 transition-colors hover:border-violet-400/50 hover:text-zinc-100"
          >
            {wrapped ? "Unwrap" : "Wrap"}
          </button>
          {copy ? <CopyButton text={code} /> : null}
        </div>
      </div>
      <pre
        className={`p-4 text-[13px] leading-relaxed text-zinc-200 min-w-0 ${
          wrapped ? "whitespace-pre-wrap break-all" : ""
        }`}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}
