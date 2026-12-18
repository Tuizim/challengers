"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { ActionState } from "@/app/actions";
import { Spinner } from "@/components/ui";

export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children: ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction] = useActionState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (resetOnSuccess && state?.ok) ref.current?.reset();
  }, [state, resetOnSuccess]);
  return (
    <form ref={ref} action={formAction} className={className}>
      {children}
      <FormMessage state={state} />
    </form>
  );
}

export function FormMessage({ state }: { state: ActionState }) {
  if (!state?.error && !state?.ok) return null;
  return (
    <p
      role={state.error ? "alert" : "status"}
      className={`animate-float-up mt-3 rounded-xl px-3 py-2.5 text-sm ${state.error ? "bg-bad/10 text-bad" : "bg-good/10 text-good"}`}
    >
      {state.error ?? state.ok}
    </p>
  );
}

export function SubmitButton({
  children,
  className = "btn-primary w-full",
  pendingText = "Aguarde…",
  name,
  value,
  disabled,
}: {
  children: ReactNode;
  className?: string;
  /** null = só o indicador, para botões estreitos. */
  pendingText?: string | null;
  name?: string;
  value?: string;
  disabled?: boolean;
}) {
  const { pending, data } = useFormStatus();
  const mine = pending && (!name || data?.get(name) === value);
  return (
    <button type="submit" className={className} disabled={pending || disabled} aria-busy={mine || undefined} name={name} value={value}>
      {mine ? <><Spinner />{pendingText ?? <span className="sr-only">Aguarde…</span>}</> : children}
    </button>
  );
}
