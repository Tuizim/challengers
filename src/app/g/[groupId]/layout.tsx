import { AppHeader } from "@/components/app-header";
import { BottomNav } from "@/components/bottom-nav";
import { LeagueSwitcher } from "@/components/league-switcher";
import { loadGroup } from "@/lib/group-data";
import { createClient } from "@/lib/supabase/server";

export default async function GroupLayout({ children, params }: LayoutProps<"/g/[groupId]">) {
  const { groupId } = await params;
  const d = await loadGroup(groupId);
  const supabase = await createClient();
  const [{ data: memberships }, { count: pending }] = await Promise.all([
    supabase.from("group_members").select("group:groups(id, name, status)").eq("user_id", d.user.id).order("joined_at", { ascending: false }),
    d.myGym
      ? supabase.from("attempts").select("id", { count: "exact", head: true }).eq("gym_id", d.myGym.id).in("status", ["in_progress", "awaiting_review"])
      : { count: 0 },
  ]);
  const leagues = (memberships ?? []).map((m) => m.group).filter((g) => g !== null);
  return (
    <>
      <AppHeader>
        <LeagueSwitcher current={{ id: d.group.id, name: d.group.name, status: d.group.status }} leagues={leagues} />
      </AppHeader>
      <main className="mx-auto max-w-xl px-4 pb-28 pt-5">{children}</main>
      <BottomNav groupId={groupId} userId={d.user.id} pending={pending ?? 0} />
    </>
  );
}
