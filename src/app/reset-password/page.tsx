import { resetPassword } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Field } from "@/components/ui";
import { requireUser } from "@/lib/supabase/server";

export const metadata = { title: "Nova senha" };

export default async function ResetPasswordPage() {
  await requireUser();
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5">
      <div className="card p-5">
        <h1 className="mb-4 text-xl font-semibold tracking-tight">Definir nova senha</h1>
        <ActionForm action={resetPassword} className="space-y-4">
          <Field label="Nova senha" hint="Mínimo de 6 caracteres">
            <input className="input" type="password" name="password" autoComplete="new-password" minLength={6} required />
          </Field>
          <Field label="Confirmar senha">
            <input className="input" type="password" name="confirm" autoComplete="new-password" minLength={6} required />
          </Field>
          <SubmitButton pendingText="Salvando…">Salvar senha</SubmitButton>
        </ActionForm>
      </div>
    </main>
  );
}
