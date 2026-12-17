import { redirect } from "next/navigation";
import { ChallengeForm } from "@/components/challenge-form";
import { PageHeader } from "@/components/ui";
import { loadGroup } from "@/lib/group-data";

export const metadata = { title: "Novo desafio" };

export default async function NewChallengePage({ params, searchParams }: PageProps<"/g/[groupId]/leader/challenges/new">) {
  const { groupId } = await params;
  const { kind } = await searchParams;
  const d = await loadGroup(groupId);
  if (!d.myGym) redirect(`/g/${groupId}/leader`);
  const k = kind === "battle" ? "battle" : "individual";
  return (
    <>
      <PageHeader title={k === "battle" ? "Nova batalha" : "Novo desafio individual"} back={`/g/${groupId}/leader`} subtitle={d.myGym.name} />
      <ChallengeForm groupId={groupId} gymId={d.myGym.id} kind={k} />
    </>
  );
}
