"use client";

import { useState } from "react";
import { reviewAttempt } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";

export function ReviewPanel({ groupId, attemptId, kind }: { groupId: string; attemptId: string; kind: "individual" | "battle" }) {
  const [decision, setDecision] = useState(kind === "battle" ? "win" : "approve");
  const options =
    kind === "battle"
      ? [
          ["win", "Desafiante venceu", "Ganha a insígnia"],
          ["loss", "Eu venci", "Pode tentar de novo outro dia"],
          ["draw", "Empate", "Pode tentar de novo outro dia"],
          ["cancel", "Não aconteceu", "Cancela, com justificativa"],
        ]
      : [
          ["approve", "Aprovar", "Cumpriu os critérios e ganha a insígnia"],
          ["reject", "Reprovar", "Não cumpriu — explique o motivo"],
        ];
  const needsReason = decision === "reject" || decision === "cancel";
  return (
    <ActionForm action={reviewAttempt} className="space-y-3">
      <input type="hidden" name="group" value={groupId} />
      <input type="hidden" name="attempt" value={attemptId} />
      <div className="grid gap-2" role="radiogroup">
        {options.map(([v, label, hint]) => (
          <label key={v} className="cursor-pointer">
            <input type="radio" name="decision" value={v} checked={decision === v} onChange={() => setDecision(v)} className="peer sr-only" />
            <span className="flex items-center justify-between gap-3 rounded-xl bg-night px-4 py-3 shadow-[0_0_0_1px_oklch(1_0_0/0.08)] transition-[box-shadow,background-color] peer-checked:bg-surface-2 peer-checked:shadow-[0_0_0_1.5px_var(--color-gold)] peer-focus-visible:ring-2 peer-focus-visible:ring-gold/40">
              <span className="font-medium">{label}</span>
              <span className="text-right text-xs text-mist">{hint}</span>
            </span>
          </label>
        ))}
      </div>
      <label className="block">
        <span className="label">{needsReason ? "Por quê?" : "Quer deixar um recado? (opcional)"}</span>
        <textarea name="reason" className="input" required={needsReason} minLength={needsReason ? 3 : undefined} maxLength={1000} placeholder={needsReason ? "O desafiante vai ler isto" : "Ex.: Mandou bem!"} />
      </label>
      <SubmitButton pendingText="Registrando…">{decision === "approve" || decision === "win" ? "Confirmar e entregar a insígnia" : "Confirmar"}</SubmitButton>
    </ActionForm>
  );
}
