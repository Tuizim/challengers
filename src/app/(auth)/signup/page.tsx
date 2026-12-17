import Link from "next/link";
import { signUp } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Field } from "@/components/ui";

export const metadata = { title: "Criar conta" };

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const { next } = await searchParams;
  return (
    <>
      <h1 className="mb-1 text-xl font-semibold tracking-tight">Criar conta</h1>
      <p className="mb-5 text-[15px] text-mist">Leva menos de um minuto.</p>
      <ActionForm action={signUp} className="space-y-4">
        <input type="hidden" name="next" value={typeof next === "string" ? next : ""} />
        <Field label="Seu nome" hint="É assim que os amigos vão te ver.">
          <input className="input" name="name" autoComplete="nickname" maxLength={40} required />
        </Field>
        <Field label="E-mail">
          <input className="input" type="email" name="email" autoComplete="email" inputMode="email" required />
        </Field>
        <Field label="Senha" hint="Mínimo de 6 caracteres">
          <input className="input" type="password" name="password" autoComplete="new-password" minLength={6} required />
        </Field>
        <Field label="Confirmar senha">
          <input className="input" type="password" name="confirm" autoComplete="new-password" minLength={6} required />
        </Field>
        <SubmitButton pendingText="Criando…">Criar conta</SubmitButton>
      </ActionForm>
      <p className="mt-5 text-center text-sm text-mist">
        Já tem conta? <Link href="/login" className="font-semibold text-gold">Entrar</Link>
      </p>
    </>
  );
}
