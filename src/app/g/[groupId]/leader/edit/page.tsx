import { redirect } from "next/navigation";
import { GymForm } from "@/components/gym-form";
import { PageHeader } from "@/components/ui";

import { loadGroup } from "@/lib/group-data";

export const metadata = { title: "Editar ginásio" };

export default async function EditGymPage({ params }: PageProps<"/g/[groupId]/leader/edit">) {
  const { groupId } = await params;
  const d = await loadGroup(groupId);
  if (!d.myGym) redirect(`/g/${groupId}/leader`);
  const taken = Object.fromEntries(d.gyms.map((g) => [g.category, d.people.get(g.leader_id)?.display_name ?? "outro"]));
  return (
    <>
      <PageHeader title="Editar ginásio" back={`/g/${groupId}/leader`} />
      <GymForm groupId={groupId} gym={d.myGym} taken={taken} locked={d.group.status !== "setup"} />
    </>
  );
}
