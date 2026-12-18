"use client";

import { useState, useSyncExternalStore } from "react";
import { Minus, Plus } from "lucide-react";
import { createGroup } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { TimezoneSelect } from "@/components/timezone-select";

const STEPS = ["Você manda o convite", "Cada um funda o seu ginásio", "Quem juntar todas as insígnias vence"];

export function NewLeagueForm() {
  const [name, setName] = useState("");
  const [min, setMin] = useState(3);
  // Fuso do aparelho; no servidor usa o padrão (evita divergência na hidratação).
  const tz = useSyncExternalStore(
    () => () => {},
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => "America/Sao_Paulo",
  );

  return (
    <ActionForm action={createGroup}>
      <div className="flex flex-col items-center text-center">
        <h1 className="text-[28px] font-bold leading-tight text-white">Nova liga</h1>
        <label className="mt-6 block w-full">
          <span className="sr-only">Nome da liga</span>
          <input
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            minLength={2}
            required
            autoFocus
            autoComplete="off"
            placeholder="Nome da liga"
            className="w-full border-0 border-b border-line bg-transparent pb-2 text-center font-display text-[26px] font-semibold tracking-tight text-white outline-none placeholder:text-mist/60 focus:border-gold"
          />
        </label>
        <p className="mt-2 text-sm text-mist">Ex.: Liga da Firma, Turma do Vôlei</p>
      </div>

      <ol className="mx-auto mt-8 max-w-xs space-y-2.5">
        {STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-3 text-[15px] text-fog">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-semibold tabular-nums text-mist">{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>

      <details className="group mt-8 rounded-xl bg-surface px-4 shadow-[0_0_0_1px_oklch(1_0_0/0.08)] border border-transparent">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-[15px] text-fog [&::-webkit-details-marker]:hidden">
          Ajustes
          <span className="text-right text-sm text-mist group-open:hidden">Mínimo {min} pessoas · fuso automático</span>
        </summary>
        <div className="space-y-5 pb-4 pt-1">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[15px] text-fog">Mínimo de participantes</p>
              <p className="text-xs text-mist">Para poder começar a competição</p>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setMin((m) => Math.max(2, m - 1))} disabled={min <= 2} className="grid h-10 w-10 place-items-center rounded-full bg-surface-2 text-fog disabled:opacity-40" aria-label="Diminuir">
                <Minus className="h-4 w-4" strokeWidth={2} />
              </button>
              <span className="w-8 text-center text-lg font-semibold tabular-nums text-white" aria-live="polite">{min}</span>
              <button type="button" onClick={() => setMin((m) => Math.min(10, m + 1))} disabled={min >= 10} className="grid h-10 w-10 place-items-center rounded-full bg-surface-2 text-fog disabled:opacity-40" aria-label="Aumentar">
                <Plus className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
          </div>
          <label className="block">
            <span className="text-[15px] text-fog">Fuso horário</span>
            <span className="mb-1.5 block text-xs text-mist">O dia vira à meia-noite deste fuso (limite de 1 desafio por dia)</span>
            <TimezoneSelect key={tz} defaultValue={tz} />
          </label>
        </div>
      </details>
      <input type="hidden" name="min" value={min} />

      <div className="mt-6">
        <SubmitButton pendingText="Criando…" disabled={name.trim().length < 2}>Criar liga</SubmitButton>
      </div>
    </ActionForm>
  );
}
