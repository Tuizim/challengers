import { Link } from "@/components/link";
import { forgotPassword } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Field } from "@/components/ui";

export const metadata = { title: "Recuperar senha" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="mb-1 text-xl font-semibold tracking-tight">Recuperar senha</h1>
      <p className="mb-5 text-sm text-mist">Enviaremos um link para você criar uma nova senha.</p>
      <ActionForm action={forgotPassword} className="space-y-4">
        <Field label="E-mail">
          <input className="input" type="email" name="email" autoComplete="email" inputMode="email" required />
        </Field>
        <SubmitButton pendingText="Enviando…">Enviar link</SubmitButton>
      </ActionForm>
      <p className="mt-5 text-center text-sm">
        <Link href="/login" className="text-mist hover:text-white">Voltar ao login</Link>
      </p>
    </>
  );
}
