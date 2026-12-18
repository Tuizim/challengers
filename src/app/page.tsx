import Link from "next/link";
import { Plus } from "lucide-react";
import { joinGroup } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AppHeader } from "@/components/app-header";
import { Chip, Empty } from "@/components/ui";
import { GROUP_STATUS } from "@/lib/game";
import { createClient, requireProfile } from "@/lib/supabase/server";

export default async function HomePage() {
  const { user } = await requireProfile();
  const supabase = await createClient();
  const { data: memberships } = await supabase
    .from("group_members")
    .select("group:groups(id, name, emblem, status, description, champion_id)")
    .eq("user_id", user.id)
    .order("joined_at", { ascending: false });
  const groups = (memberships ?? []).map((m) => m.group).filter((g) => g !== null);

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-5">
        <h1 className="text-[28px] font-bold leading-tight text-white">Suas ligas</h1>
        <p className="mb-4 text-[15px] text-mist">Cada liga é uma competição só entre vocês.</p>

        {groups.length ? (
          <ul className="space-y-3">
            {groups.map((g) => (
              <li key={g.id}>
                <Link href={`/g/${g.id}`} className="card flex items-center gap-3 px-5 py-4 card-hover">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-lg font-semibold tracking-tight text-white">{g.name}</span>
                    {g.description ? <span className="block truncate text-sm text-mist">{g.description}</span> : null}
                  </span>
                  <Chip tone={GROUP_STATUS[g.status].tone}>{g.champion_id === user.id ? "Você venceu" : GROUP_STATUS[g.status].label}</Chip>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty title="Você ainda não está em nenhuma liga">Crie uma e chame os amigos, ou cole aqui embaixo o convite que alguém te mandou.</Empty>
        )}

        <div className="mt-6 grid gap-3">
          <Link href="/groups/new" className="btn-primary">
            <Plus className="h-5 w-5" strokeWidth={2} /> Criar uma liga
          </Link>
          <div className="card">
            <h2 className="mb-2 text-[15px] font-semibold">Recebeu um convite?</h2>
            <ActionForm action={joinGroup} className="flex gap-2">
              <input name="code" className="input uppercase" placeholder="Código ou link" autoCapitalize="characters" required />
              <SubmitButton className="btn-secondary shrink-0" pendingText="…">Entrar</SubmitButton>
            </ActionForm>
          </div>
        </div>
      </main>
    </>
  );
}
