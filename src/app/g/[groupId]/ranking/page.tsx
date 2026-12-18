import { Link } from "@/components/link";
import { Insignia } from "@/components/insignia";
import { Avatar, Empty, PageHeader } from "@/components/ui";
import { CATEGORIES, fmtRelative } from "@/lib/game";
import { loadGroup } from "@/lib/group-data";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Ranking" };

export default async function RankingPage({ params }: PageProps<"/g/[groupId]/ranking">) {
  const { groupId } = await params;
  const d = await loadGroup(groupId);
  const supabase = await createClient();
  const { data: ranking } = await supabase.rpc("group_ranking", { p_group: groupId });
  const rows = ranking ?? [];
  const leader = rows[0];
  const me = rows.find((r) => r.user_id === d.user.id);
  const myPos = rows.findIndex((r) => r.user_id === d.user.id) + 1;

  // Uma frase sobre a disputa, no lugar de gráficos.
  const headline = !leader || leader.badges === 0
    ? "Ninguém pontuou ainda. A primeira insígnia está em aberto."
    : d.group.champion_id
      ? `${d.group.champion_id === d.user.id ? "Você" : leader.display_name} venceu a liga.`
      : myPos === 1
        ? rows[1] && rows[1].badges === me?.badges
          ? `Você e ${rows[1].display_name} estão empatados, mas você chegou primeiro.`
          : `Você lidera com ${me?.badges} de ${me?.total}.`
        : me && me.badges === leader.badges
          ? `Empate com ${leader.display_name} em ${leader.badges}. Quem chegou primeiro fica na frente.`
          : `${leader.display_name} lidera com ${leader.badges}. Você tem ${me?.badges ?? 0}.`;

  return (
    <>
      <PageHeader title="Ranking" subtitle={headline} />
      {!rows.length ? <Empty title="Sem participantes" /> : (
        <ol className="card divide-y divide-white/[0.06] py-1">
          {rows.map((r, i) => (
            <li key={r.user_id}>
              <Link href={`/g/${groupId}/players/${r.user_id}`} className="flex items-center gap-3 py-3">
                <span className={`w-5 text-center text-sm tabular-nums ${i === 0 && r.badges > 0 ? "font-semibold text-gold" : "text-mist"}`}>{i + 1}</span>
                <Avatar avatar={r.avatar} name={r.display_name} id={r.user_id} size={36} ring={r.is_champion} />
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-[15px] ${r.user_id === d.user.id ? "font-semibold text-white" : "text-fog"}`}>
                    {r.user_id === d.user.id ? "Você" : r.display_name}
                    {r.is_champion ? <span className="ms-2 text-xs font-medium text-gold">Campeão</span> : null}
                  </p>
                  <p className="truncate text-xs text-mist">
                    {r.gym_category ? <>Líder de <span style={{ color: CATEGORIES[r.gym_category].color }}>{CATEGORIES[r.gym_category].label}</span></> : "Sem ginásio"}
                  </p>
                </div>
                <span className="text-[15px] tabular-nums text-mist"><b className="font-semibold text-white">{r.badges}</b>/{r.total}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}

      <h2 className="section-title">Ordem das conquistas</h2>
      {d.badges.length ? (
        <ol className="card divide-y divide-white/[0.06] py-1">
          {d.badges.map((b) => {
            const gym = d.gymById.get(b.gym_id)!;
            const p = d.people.get(b.user_id);
            return (
              <li key={b.seq} className="flex items-center gap-3 py-2.5">
                <Insignia category={gym.category} size={30} />
                <span className="min-w-0 flex-1 text-sm text-fog">
                  {b.user_id === d.user.id ? "Você" : p?.display_name} venceu {gym.name}
                </span>
                <span className="text-xs text-mist">{fmtRelative(b.earned_at)}</span>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="text-sm text-mist">Assim que alguém vencer um ginásio, aparece aqui.</p>
      )}
    </>
  );
}
