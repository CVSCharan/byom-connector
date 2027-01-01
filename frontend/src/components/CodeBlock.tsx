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
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800/50 bg-[var(--bg-panel)] shadow-lg shadow-black/30">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-800/50 bg-zinc-950/50 px-4 py-2.5">
        <span className="font-mono text-xs text-zinc-400">{filename ?? "terminal"}</span>
        {copy ? <CopyButton text={code} /> : null}
      </div>
      <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed text-zinc-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}