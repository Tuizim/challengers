"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export function CopyInvite({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}/join/${code}` : `/join/${code}`;
  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  async function share() {
    if (navigator.share) await navigator.share({ title: "Challengers", text: "Entre na minha liga no Challengers!", url }).catch(() => {});
    else copy();
  }
  return (
    <div>
      <div className="flex items-center justify-between rounded-xl bg-night px-4 py-3 shadow-[0_0_0_1px_oklch(1_0_0/0.08)]">
        <span className="font-mono text-xl font-semibold tracking-[0.15em] text-white">{code}</span>
        <button type="button" onClick={copy} className="btn-ghost" aria-label="Copiar link do convite">
          {copied ? <Check className="h-5 w-5 text-good" /> : <Copy className="h-5 w-5" />}
        </button>
      </div>
      <button type="button" onClick={share} className="btn-secondary mt-2 w-full">
        <Share2 className="h-4 w-4" strokeWidth={2} /> Mandar convite
      </button>
    </div>
  );
}
