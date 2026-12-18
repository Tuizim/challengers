import { LogOut } from "lucide-react";
import { signOut, updateProfile } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ProfileFields } from "@/components/profile-fields";
import { PageHeader } from "@/components/ui";
import { requireProfile } from "@/lib/supabase/server";

export const metadata = { title: "Minha conta" };

export default async function MePage() {
  const { user, profile } = await requireProfile("/me");
  return (
    <>
      <PageHeader title="Minha conta" back="/" subtitle={user.email} />
      <ActionForm action={updateProfile} className="card space-y-5">
        <ProfileFields name={profile.display_name} avatar={profile.avatar} />
        <SubmitButton pendingText="Salvando…">Salvar</SubmitButton>
      </ActionForm>
      <form action={signOut} className="mt-6">
        <SubmitButton className="btn-secondary w-full" pendingText="Saindo…"><LogOut className="h-4 w-4" /> Sair da conta</SubmitButton>
      </form>
    </>
  );
}
