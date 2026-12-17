"use client";

import { useRef, type ReactNode } from "react";
import { startAttempt } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";

/** Confirmação obrigatória antes de iniciar: consome a oportunidade do dia. */
export function StartDialog({
  trigger,
  title,
  children,
  fields,
  confirmLabel,
  disabled,
}: {
  trigger: ReactNode;
  title: string;
  children: ReactNode;
  fields: Record<string, string>;
  confirmLabel: string;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="btn-primary w-full" disabled={disabled} onClick={() => ref.current?.showModal()}>
        {trigger}
      </button>
      <dialog
        ref={ref}
        className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-transparent bg-surface p-0 text-left text-fog shadow-[0_0_0_1px_oklch(1_0_0/0.1)] backdrop:bg-black/70"
        onClick={(e) => e.target === ref.current && ref.current?.close()}
      >
        <div className="p-5">
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <div className="mt-2 space-y-2 text-[15px] leading-relaxed">{children}</div>
          <p className="mt-3 rounded-xl bg-warn/10 px-3 py-2.5 text-sm text-warn">
            Só dá para iniciar um desafio por dia. Depois deste, o próximo fica para amanhã.
          </p>
          <ActionForm action={startAttempt} className="mt-4">
            {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className="btn-secondary" onClick={() => ref.current?.close()}>Agora não</button>
              <SubmitButton className="btn-primary" pendingText="Iniciando…">{confirmLabel}</SubmitButton>
            </div>
          </ActionForm>
        </div>
      </dialog>
    </>
  );
}
