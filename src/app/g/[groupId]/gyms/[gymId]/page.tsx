import { Link } from "@/components/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ChallengePicker } from "@/components/challenge-picker";
import { NextChallengeTimer } from "@/components/next-challenge-timer";
import { Insignia } from "@/components/insignia";
import { Avatar, BackLink, Chip } from "@/components/ui";
import { ATTEMPT_STATUS, CATEGORIES, fmtDateTime, insigniaName } from "@/lib/game";
import { gymStateFor, loadGroup } from "@/lib/group-data";
import { createClient } from "@/lib/supabase/server";

export default async function GymPage({ params }: PageProps<"/g/[groupId]/gyms/[gymId]">) {
  const { groupId, gymId } = await params;
  const d = await loadGroup(groupId);
  const gym = d.gymById.get(gymId);
  if (!gym) notFound();
  const supabase = await createClient();
  const [{ data: availability }, { data: battles }, { data: myAttempts }] = await Promise.all([
    supabase.rpc("gym_availability", { p_gym: gymId }),
    supabase.from("challenges").select("*").eq("gym_id", gymId).eq("kind", "battle").eq("status", "active").order("created_at"),
    supabase.from("attempts").select("id, kind, status, started_at").eq("gym_id", gymId).eq("challenger_id", d.user.id).order("started_at", { ascending: false }),
  ]);

  const cat = CATEGORIES[gym.category];
  const leader = d.people.get(gym.leader_id);
  const leaderFirst = leader?.display_name.split(" ")[0] ?? "o líder";
  const state = gymStateFor(d, gymId);
  const secretCount = Number((availability ?? []).find((a) => a.kind === "individual")?.active_count ?? 0);
  const open = d.myOpen.find((a) => a.gym_id === gymId);

  // Uma frase que explica a situação, em vez de vários avisos.
  const situation =
    state === "mine" ? { text: "Este é o seu ginásio. Os outros vêm até aqui para conquistar sua insígnia.", href: `/g/${groupId}/leader`, cta: "Gerenciar" }
    : state === "earned" ? { text: `Você já venceu ${leaderFirst}. Esta insígnia é sua para sempre.` }
    : state === "pending" ? { text: "Você tem um desafio em andamento aqui.", href: open ? `/g/${groupId}/attempts/${open.id}` : undefined, cta: "Continuar" }
    : d.group.status === "setup" ? { text: "Os ginásios abrem quando a competição começar." }
    : d.group.status === "finished" ? { text: "A competição foi encerrada." }
    : null;

  return (
    <>
      <BackLink href={`/g/${groupId}/gyms`} label="Ginásios" />
      <section className="flex flex-col items-center text-center">
        <Insignia category={gym.category} earned={state === "earned" || state === "mine"} size={88} animate={state === "earned"} />
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">{gym.name}</h1>
        <p className="mt-0.5 text-sm text-mist"><span style={{ color: cat.color }}>{cat.label}</span> · vale a {insigniaName(gym.category)}</p>
        {gym.description ? <p className="mt-3 max-w-sm text-[15px] text-fog text-pretty">{gym.description}</p> : null}
        <Link href={`/g/${groupId}/players/${gym.leader_id}`} className="mt-4 inline-flex items-center gap-2 rounded-full bg-surface py-1 pe-3.5 ps-1 text-sm text-fog shadow-[0_0_0_1px_oklch(1_0_0/0.08)] hover:bg-surface-2">
          <Avatar avatar={leader?.avatar} name={leader?.display_name ?? "?"} id={gym.leader_id} size={26} /> Líder: {leader?.display_name}
        </Link>
      </section>

      {state === "idle" && d.group.status === "active" && d.daily?.used_today && d.daily.next_reset ? (
        <div className="mt-6">
          <NextChallengeTimer target={d.daily.next_reset} serverNow={d.now} timezone={d.group.timezone} compact />
        </div>
      ) : null}

      {situation ? (
        <div className="card mt-6 flex items-center gap-3">
          <p className="flex-1 text-[15px] text-fog">{situation.text}</p>
          {situation.href ? <Link href={situation.href} className="btn-secondary btn-sm shrink-0">{situation.cta}</Link> : null}
        </div>
      ) : null}

      {state !== "mine" && state !== "earned" && state !== "pending" ? (
        <div className="mt-6">
          <ChallengePicker
            groupId={groupId}
            gymId={gymId}
            leaderName={leader?.display_name ?? "o líder"}
            secretCount={secretCount}
            battles={(battles ?? []).map((b) => ({
              id: b.id, name: b.name, description: b.description, rules: b.rules,
              victory_criteria: b.victory_criteria, criteria: b.criteria, proof_type: b.proof_type,
              conditions: b.conditions,
            }))}
            canStart={state === "available"}
          />
        </div>
      ) : null}

      {myAttempts?.length ? (
        <>
          <h2 className="section-title">Suas tentativas aqui</h2>
          <ul className="card divide-y divide-white/[0.06] py-1">
            {myAttempts.map((a) => (
              <li key={a.id}>
                <Link href={`/g/${groupId}/attempts/${a.id}`} className="flex items-center gap-2 py-2.5 text-sm">
                  <span className="flex-1 text-fog">{a.kind === "battle" ? "Batalha" : "Desafio secreto"} <span className="text-mist">· {fmtDateTime(a.started_at, d.group.timezone)}</span></span>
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
