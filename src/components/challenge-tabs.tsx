"use client";

import { useState, type ReactNode } from "react";

/** Mostra uma lista por vez (secretos ou batalhas) para reduzir o ruído da tela. */
export function ChallengeTabs({ secret, battle, counts }: { secret: ReactNode; battle: ReactNode; counts: { secret: number; battle: number } }) {
  const [tab, setTab] = useState<"secret" | "battle">("secret");
  return (
    <div>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-night p-1" role="tablist" aria-label="Tipo de desafio">
        {([
          ["secret", "Secretos", counts.secret],
          ["battle", "Batalhas", counts.battle],
        ] as const).map(([key, label, n]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`flex min-h-10 items-center justify-center gap-1.5 rounded-[10px] text-sm font-medium transition-colors ${
              tab === key ? "bg-surface-2 text-white shadow-[0_0_0_1px_oklch(1_0_0/0.08)]" : "text-mist hover:text-fog"
            }`}
          >
            {label} <span className="tabular-nums text-mist">{n}</span>
          </button>
        ))}
      </div>
      <div className="mt-3" role="tabpanel">{tab === "secret" ? secret : battle}</div>
    </div>
  );
}
