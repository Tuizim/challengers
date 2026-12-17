import { LogOut } from "lucide-react";
import { signOut, updateProfile } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AppHeader } from "@/components/app-header";
import { Field, PageHeader } from "@/components/ui";
import { createClient, requireUser } from "@/lib/supabase/server";

export const metadata = { title: "Minha conta" };

export default async function MePage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-5">
        <PageHeader title="Minha conta" back="/" subtitle={user.email} />
        <ActionForm action={updateProfile} className="card space-y-5">
          <Field label="Como os amigos te veem" hint="Suas iniciais viram seu avatar.">
            <input className="input" name="name" defaultValue={profile?.display_name} maxLength={40} required />
          </Field>
          <SubmitButton pendingText="Salvando…">Salvar</SubmitButton>
        </ActionForm>
        <form action={signOut} className="mt-6">
          <button className="btn-secondary w-full"><LogOut className="h-4 w-4" /> Sair da conta</button>
        </form>
      </main>
    </>
  );
}
