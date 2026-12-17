import { notFound, redirect } from "next/navigation";
import { challengeAdmin } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ChallengeForm } from "@/components/challenge-form";
import { PageHeader } from "@/components/ui";
import { loadGroup } from "@/lib/group-data";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Editar desafio" };

export default async function EditChallengePage({ params }: PageProps<"/g/[groupId]/leader/challenges/[challengeId]">) {
  const { groupId, challengeId } = await params;
  const d = await loadGroup(groupId);
  if (!d.myGym) redirect(`/g/${groupId}/leader`);
  const supabase = await createClient();
  const [{ data: c }, { count }] = await Promise.all([
    supabase.from("challenges").select("*").eq("id", challengeId).eq("gym_id", d.myGym.id).maybeSingle(),
    supabase.from("attempts").select("id", { count: "exact", head: true }).eq("challenge_id", challengeId),
  ]);
  if (!c) notFound();
  if (count) redirect(`/g/${groupId}/leader`);
  return (
    <>
      <PageHeader title="Editar desafio" back={`/g/${groupId}/leader`} subtitle={c.name} />
      <ChallengeForm groupId={groupId} gymId={d.myGym.id} kind={c.kind} challenge={c} />
      <ActionForm action={challengeAdmin} className="mt-4">
        <input type="hidden" name="group" value={groupId} />
        <input type="hidden" name="id" value={c.id} />
        <SubmitButton name="op" value="delete" className="btn-ghost w-full text-sm text-bad" pendingText="Excluindo…">Excluir este desafio</SubmitButton>
        <p className="hint text-center">Só é possível porque ninguém o usou ainda.</p>
      </ActionForm>
    </>
  );
}
