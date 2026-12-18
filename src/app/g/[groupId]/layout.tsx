import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";
import { BottomNav } from "@/components/bottom-nav";
import { LeagueSwitcher } from "@/components/league-switcher";
import { Skeleton } from "@/components/skeleton";
import { loadGroup } from "@/lib/group-data";
import { createClient } from "@/lib/supabase/server";

// Não espere dados aqui: um layout que aguarda o banco segura a navegação e
// esconde os loading.tsx. Cada parte busca o seu dentro do próprio <Suspense>.
export default async function GroupLayout({ children, params }: LayoutProps<"/g/[groupId]">) {
  const { groupId } = await params;
  return (
    <>
      <AppHeader>
        <Suspense fallback={<Skeleton className="h-5 w-36" />}>
          <Switcher groupId={groupId} />
        </Suspense>
      </AppHeader>
      <main className="mx-auto max-w-xl px-4 pb-28 pt-5">{children}</main>
      <Suspense fallback={<BottomNav groupId={groupId} />}>
        <Nav groupId={groupId} />
      </Suspense>
    </>
  );
}

async function Switcher({ groupId }: { groupId: string }) {
  const { user, group } = await loadGroup(groupId);
  const supabase = await createClient();
  const { data: memberships } = await supabase
    .from("group_members").select("group:groups(id, name, status)").eq("user_id", user.id).order("joined_at", { ascending: false });
  const leagues = (memberships ?? []).map((m) => m.group).filter((g) => g !== null);
  return <LeagueSwitcher current={{ id: group.id, name: group.name, status: group.status }} leagues={leagues} />;
}

async function Nav({ groupId }: { groupId: string }) {
  const { user, myGym } = await loadGroup(groupId);
  const supabase = await createClient();
  const { count } = myGym
    ? await supabase.from("attempts").select("id", { count: "exact", head: true }).eq("gym_id", myGym.id).in("status", ["in_progress", "awaiting_review"])
    : { count: 0 };
  return <BottomNav groupId={groupId} userId={user.id} pending={count ?? 0} />;
}
