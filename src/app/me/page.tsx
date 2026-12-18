import { LogOut } from "lucide-react";
import { signOut, updateProfile } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AppHeader } from "@/components/app-header";
import { ProfileFields } from "@/components/profile-fields";
import { PageHeader } from "@/components/ui";
import { requireProfile } from "@/lib/supabase/server";

export const metadata = { title: "Minha conta" };

export default async function MePage() {
  const { user, profile } = await requireProfile("/me");
  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-5">
        <PageHeader title="Minha conta" back="/" subtitle={user.email} />
        <ActionForm action={updateProfile} className="card space-y-5">
          <ProfileFields name={profile.display_name} avatar={profile.avatar} />
          <SubmitButton pendingText="Salvando…">Salvar</SubmitButton>
        </ActionForm>
        <form action={signOut} className="mt-6">
          <button className="btn-secondary w-full"><LogOut className="h-4 w-4" /> Sair da conta</button>
        </form>
      </main>
    </>
  );
}
