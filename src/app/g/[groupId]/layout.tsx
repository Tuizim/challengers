import { AppHeader } from "@/components/app-header";
import { BottomNav } from "@/components/bottom-nav";
import { loadGroup } from "@/lib/group-data";
import { createClient } from "@/lib/supabase/server";

export default async function GroupLayout({ children, params }: LayoutProps<"/g/[groupId]">) {
  const { groupId } = await params;
  const d = await loadGroup(groupId);
  let pending = 0;
  if (d.myGym) {
    const supabase = await createClient();
    const { count } = await supabase.from("attempts").select("id", { count: "exact", head: true }).eq("gym_id", d.myGym.id).in("status", ["in_progress", "awaiting_review"]);
    pending = count ?? 0;
  }
  return (
    <>
      <AppHeader title={d.group.name} href={`/g/${groupId}`} />
      <main className="mx-auto max-w-xl px-4 pb-28 pt-5">{children}</main>
      <BottomNav groupId={groupId} userId={d.user.id} pending={pending} />
    </>
  );
}
