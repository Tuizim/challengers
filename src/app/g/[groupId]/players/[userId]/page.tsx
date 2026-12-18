import { Link } from "@/components/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Insignia } from "@/components/insignia";
import { Avatar, Chip } from "@/components/ui";
import { ATTEMPT_STATUS, CATEGORIES, fmtDateTime } from "@/lib/game";
import { loadGroup } from "@/lib/group-data";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Perfil" };

export default async function PlayerPage({ params }: PageProps<"/g/[groupId]/players/[userId]">) {
  const { groupId, userId } = await params;
  const d = await loadGroup(groupId);
  const person = d.people.get(userId);
  if (!person) notFound();
  const supabase = await createClient();
  const { data: attempts } = await supabase
    .from("attempts").select("id, gym_id, kind, status, started_at").eq("group_id", groupId).eq("challenger_id", userId)
    .order("started_at", { ascending: false }).limit(20);

  const ownGym = d.gyms.find((g) => g.leader_id === userId);
  const targets = d.gyms.filter((g) => g.leader_id !== userId);
  const badges = d.badges.filter((b) => b.user_id === userId);
  const isChampion = d.group.champion_id === userId;
  const isMe = userId === d.user.id;
  const first = person.display_name.split(" ")[0];
  const left = targets.length - badges.length;

  const summary = isChampion
    ? `${isMe ? "Você é" : `${first} é`} campeão de ${d.group.name}.`
    : badges.length === 0
      ? `${isMe ? "Você ainda não conquistou" : `${first} ainda não conquistou`} nenhuma insígnia.`
      : `${badges.length} de ${targets.length} insígnias. ${left === 1 ? "Falta uma." : `Faltam ${left}.`}`;

  return (
    <>
      <section className="flex flex-col items-center pt-2 text-center">
        <Avatar avatar={person.avatar} name={person.display_name} id={userId} size={76} ring={isChampion} />
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">{isMe ? "Você" : person.display_name}</h1>
        <p className="mt-1 text-[15px] text-fog">{summary}</p>
        {ownGym ? (
          <Link href={`/g/${groupId}/gyms/${ownGym.id}`} className="mt-3 text-sm text-mist hover:text-fog">
            Líder de <span className="text-fog">{ownGym.name}</span> · <span style={{ color: CATEGORIES[ownGym.category].color }}>{CATEGORIES[ownGym.category].label}</span>
          </Link>
        ) : null}
        {isMe ? <Link href="/me" className="btn-ghost mt-1 text-sm">Editar nome</Link> : null}
      </section>

      <h2 className="section-title">Coleção</h2>
      <div className="card grid grid-cols-3 gap-y-4 py-5 sm:grid-cols-4">
        {targets.map((g) => {
          const b = badges.find((x) => x.gym_id === g.id);
          return (
            <Link key={g.id} href={`/g/${groupId}/gyms/${g.id}`} className="flex flex-col items-center gap-1.5 text-center">
              <Insignia category={g.category} earned={!!b} size={56} />
              <span className={`text-xs ${b ? "text-fog" : "text-mist"}`}>{CATEGORIES[g.category].label}</span>
              {b ? <span className="text-[11px] text-mist">{fmtDateTime(b.earned_at, d.group.timezone).split(" ")[0]}</span> : null}
            </Link>
          );
        })}
        {!targets.length ? <p className="col-span-3 text-sm text-mist">Nenhum ginásio para desafiar ainda.</p> : null}
      </div>

      {attempts?.length ? (
        <>
          <h2 className="section-title">Tentativas</h2>
          <ul className="card divide-y divide-white/[0.06] py-1">
            {attempts.map((a) => (
              <li key={a.id}>
                <Link href={`/g/${groupId}/attempts/${a.id}`} className="flex items-center gap-2 py-2.5 text-sm">
                  <span className="min-w-0 flex-1 truncate text-fog">
                    {d.gymById.get(a.gym_id)?.name} <span className="text-mist">· {a.kind === "battle" ? "batalha" : "secreto"}</span>
                  </span>
                  <Chip tone={ATTEMPT_STATUS[a.status].tone}>{ATTEMPT_STATUS[a.status].label}</Chip>
                  <ChevronRight className="h-4 w-4 text-mist/60" strokeWidth={1.75} />
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </>
  );
}
