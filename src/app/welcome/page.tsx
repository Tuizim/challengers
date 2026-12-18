import { redirect } from "next/navigation";
import { completeProfile } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ProfileFields } from "@/components/profile-fields";
import { Brand } from "@/components/ui";
import { safeNext } from "@/lib/safe-next";
import { getProfile } from "@/lib/supabase/server";

export const metadata = { title: "Seu perfil" };

// Primeiro acesso: requireProfile() traz para cá quem ainda não escolheu nome e avatar.
export default async function WelcomePage({ searchParams }: PageProps<"/welcome">) {
  const next = safeNext((await searchParams).next);
  const profile = await getProfile();
  if (profile?.avatar) redirect(next);
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-10">
      <div className="mb-8 text-center"><Brand size="lg" /></div>
      <div className="card p-5">
        <h1 className="mb-1 text-xl font-semibold tracking-tight">Quem é você na liga?</h1>
        <p className="mb-5 text-[15px] text-mist">Escolha seu nome e avatar. Dá para trocar depois.</p>
        <ActionForm action={completeProfile} className="space-y-5">
          <input type="hidden" name="next" value={next} />
          <ProfileFields />
          <SubmitButton pendingText="Salvando…">Continuar</SubmitButton>
        </ActionForm>
      </div>
    </main>
  );
}
