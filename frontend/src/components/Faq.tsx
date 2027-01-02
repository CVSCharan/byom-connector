"use client";

import { useState } from "react";

const FAQ = [
  {
    q: "How do I install the plugin?",
    a: "Clone the repository into your Antigravity plugins directory, export PROVIDER_BASE_URL and PROVIDER_API_KEY, and run setup-byom.sh (macOS/Linux) or setup-byom.ps1 (Windows). See Getting Started for the exact commands.",
  },
  {
    q: "Can I use this on mobile?",
    a: "agy-byom runs via a local shell and listens on 127.0.0.1:24180. A mobile device can only reach it if you host the gateway on a machine accessible over your LAN or your own tunnel.",
  },
  {
    q: "Is this officially supported by Google?",
    a: "No. BYOM Connector is an independent community plugin published by cvsthra. It is not affiliated with, endorsed by, or approved by Google or the Antigravity Marketplace.",
  },
  {
    q: "Which providers work?",
    a: "Any OpenAI-compatible /v1 endpoint that exposes GET /models. The connector discovers models dynamically and skips entries marked streaming: false or tool_selection_only: true. It does not hardcode provider names.",
  },
  {
    q: "Where are my API keys stored?",
    a: "The plugin repository never stores keys. Your key is passed to agy-byom via an environment variable (--api-key-env) and stored locally by agy-byom on your machine. Do not commit keys or .env files.",
  },
  {
    q: "How do I recover from errors or uninstall?",
    a: "Run agy-byom doctor to check gateway health, agy-byom test-tools to verify a model, or agy-byom sync-antigravity --remove to remove all synced models. Then delete ~/.gemini/config/plugins/byom-connector if uninstalling.",
  },
];

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <dl className="space-y-3">
      {FAQ.map((item, i) => {
        const open = openIndex === i;
        return (
          <div key={item.q} className="overflow-hidden rounded-xl border border-white/10 bg-white/5">
            <dt>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`faq-panel-${i}`}
                onClick={() => setOpenIndex(open ? null : i)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left font-medium text-zinc-100 hover:bg-white/[0.03]"
              >
                {item.q}
                <svg
                  className={`h-5 w-5 shrink-0 text-zinc-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </dt>
            {open && (
              <dd id={`faq-panel-${i}`} className="px-5 pb-5 text-sm leading-relaxed text-zinc-400">
                {item.a}
              </dd>
            )}
          </div>
        );
      })}
    </dl>
  );
}
