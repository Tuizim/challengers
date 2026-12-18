import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { createClient, requireProfile, requireUser } from "@/lib/supabase/server";
import { OPEN_STATUSES } from "@/lib/game";

/** Dados base do grupo, carregados uma vez por requisição. */
export const loadGroup = cache(async (groupId: string) => {
  const supabase = await createClient();
  const user = await requireUser();
  // Perfil e dados do grupo em paralelo: cada ida ao banco a menos aparece no celular.
  const [, { data: group }, { data: members }, { data: gyms }, { data: badges }, { data: daily }, { data: myOpen }] = await Promise.all([
    requireProfile(`/g/${encodeURIComponent(groupId)}`),
    supabase.from("groups").select("*").eq("id", groupId).maybeSingle(),
    supabase.from("group_members").select("user_id, is_owner, joined_at, profile:profiles(id, display_name, avatar)").eq("group_id", groupId).order("joined_at"),
    supabase.from("gyms").select("*").eq("group_id", groupId).order("created_at"),
    supabase.from("badges").select("*").eq("group_id", groupId).order("seq"),
    supabase.rpc("my_daily_status", { p_group: groupId }),
    supabase.from("attempts").select("id, gym_id, kind, status, started_at").eq("group_id", groupId).eq("challenger_id", user.id).in("status", OPEN_STATUSES),
  ]);
  if (!group) notFound();

  const people = new Map((members ?? []).map((m) => [m.user_id, m.profile!]));
  const myGym = (gyms ?? []).find((g) => g.leader_id === user.id) ?? null;
  const myBadges = (badges ?? []).filter((b) => b.user_id === user.id);
  const otherGyms = (gyms ?? []).filter((g) => g.leader_id !== user.id);
  const isOwner = (members ?? []).some((m) => m.user_id === user.id && m.is_owner);

  return {
    now: Date.now(), // relógio do servidor no momento da requisição (base para contagens)
    user,
    group,
    members: members ?? [],
    people,
    gyms: gyms ?? [],
    gymById: new Map((gyms ?? []).map((g) => [g.id, g])),
    badges: badges ?? [],
    myGym,
    myBadges,
    otherGyms,
    isOwner,
    daily: daily?.[0] ?? null,
    myOpen: myOpen ?? [],
  };
});

export type GroupData = Awaited<ReturnType<typeof loadGroup>>;

export function gymStateFor(d: GroupData, gymId: string) {
  const gym = d.gymById.get(gymId)!;
  if (gym.leader_id === d.user.id) return "mine" as const;
  if (d.myBadges.some((b) => b.gym_id === gymId)) return "earned" as const;
  const open = d.myOpen.some((a) => a.gym_id === gymId);
  if (open) return "pending" as const;
  if (d.group.status === "active" && !d.daily?.used_today) return "available" as const;
  return "idle" as const;
}
