import { Link } from "@/components/link";
import { signIn } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Field } from "@/components/ui";

export const metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, confirmed } = await searchParams;
  return (
    <>
      <h1 className="mb-1 text-xl font-semibold tracking-tight">Entrar</h1>
      <p className="mb-5 text-[15px] text-mist">Que bom te ver de novo.</p>
      {confirmed ? <p className="mb-4 rounded-xl bg-good/10 px-3 py-2.5 text-sm text-good">E-mail confirmado! Agora é só entrar.</p> : null}
      <ActionForm action={signIn} className="space-y-4">
        <input type="hidden" name="next" value={typeof next === "string" ? next : ""} />
        <Field label="E-mail">
          <input className="input" type="email" name="email" autoComplete="email" inputMode="email" required />
        </Field>
        <Field label="Senha">
          <input className="input" type="password" name="password" autoComplete="current-password" required />
        </Field>
        <SubmitButton pendingText="Entrando…">Entrar</SubmitButton>
      </ActionForm>
      <div className="mt-5 flex flex-col items-center gap-2 text-sm">
        {/* Sem SMTP em produção: o link para /forgot-password fica oculto (ver README, Deploy). */}
        <span className="text-mist">
          Novo por aqui?{" "}
          <Link href={`/signup${typeof next === "string" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-gold">
            Criar conta
          </Link>
        </span>
      </div>
    </>
  );
}
