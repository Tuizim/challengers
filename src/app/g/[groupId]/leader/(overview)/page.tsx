import { Link } from "@/components/link";
import { ChevronRight, Plus } from "lucide-react";
import { challengeAdmin } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ChallengeTabs } from "@/components/challenge-tabs";
import { GymForm } from "@/components/gym-form";
import { IncomingBattle, IncomingProof } from "@/components/incoming";
import { Insignia } from "@/components/insignia";
import { Empty, PageHeader } from "@/components/ui";
import { ATTEMPT_STATUS, CATEGORIES, fmtRelative, PROOF_TYPES, type Tables } from "@/lib/game";
import { loadGroup } from "@/lib/group-data";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Meu ginásio" };

const RESULT_TEXT: Record<string, { text: string; cls: string }> = {
  approved: { text: "venceu", cls: "text-good" },
  rejected: { text: "não passou", cls: "text-mist" },
  abandoned: { text: "desistiu", cls: "text-mist" },
  cancelled: { text: "cancelado", cls: "text-mist" },
};

export default async function LeaderPage({ params }: PageProps<"/g/[groupId]/leader">) {
  const { groupId } = await params;
  const d = await loadGroup(groupId);

  if (!d.myGym) {
    const taken = Object.fromEntries(d.gyms.map((g) => [g.category, d.people.get(g.leader_id)?.display_name ?? "outro"]));
    return (
      <>
        <PageHeader title="Fundar meu ginásio" />
        {d.group.status === "setup" ? (
          <GymForm groupId={groupId} gym={null} taken={taken} locked={false} />
        ) : (
          <Empty title="A fase de configuração terminou">Novos ginásios só podem ser criados antes do início da competição.</Empty>
        )}
      </>
    );
  }

  const gym = d.myGym;
  const supabase = await createClient();
  const [{ data: challenges }, { data: attempts }] = await Promise.all([
    supabase.from("challenges").select("*").eq("gym_id", gym.id).order("created_at"),
    supabase.from("attempts").select("*, challenge:challenges(name, victory_criteria)").eq("gym_id", gym.id).order("started_at", { ascending: false }).limit(50),
  ]);
  const usedIds = new Set((attempts ?? []).map((a) => a.challenge_id));
  const open = (attempts ?? []).filter((a) => a.status === "awaiting_review" || a.status === "in_progress");
  const battles = open.filter((a) => a.kind === "battle");
  const proofs = open.filter((a) => a.kind === "individual" && a.status === "awaiting_review");
  const doing = open.filter((a) => a.kind === "individual" && a.status === "in_progress");
  const history = (attempts ?? []).filter((a) => !open.includes(a)).slice(0, 4);
  const individuals = (challenges ?? []).filter((c) => c.kind === "individual");
  const battleList = (challenges ?? []).filter((c) => c.kind === "battle");
  const cat = CATEGORIES[gym.category];
  const me = { id: d.user.id, name: d.people.get(d.user.id)?.display_name ?? "Você", avatar: d.people.get(d.user.id)?.avatar };

  const activeInd = individuals.filter((c) => c.status === "active").length;
  const activeBat = battleList.filter((c) => c.status === "active").length;
  const subtitle = !activeInd || !activeBat
    ? `Para abrir, falta ${[!activeInd && "um desafio secreto ativo", !activeBat && "uma batalha ativa"].filter(Boolean).join(" e ")}.`
    : open.length ? null : "Ninguém desafiando agora.";

  return (
    <>
      <div className="mb-5 flex items-center gap-3">
        <Insignia category={gym.category} size={48} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-semibold tracking-tight text-white">{gym.name}</h1>
          <p className="text-sm text-mist">Ginásio de <span style={{ color: cat.color }}>{cat.label}</span></p>
        </div>
        <Link href={`/g/${groupId}/leader/edit`} className="btn-ghost text-sm">Editar</Link>
      </div>

      {subtitle ? <p className="mb-5 text-[15px] text-fog">{subtitle}</p> : null}

      {battles.length || proofs.length ? (
        <div className="mb-6 space-y-3">
          {battles.map((a) => (
            <IncomingBattle
              key={a.id}
              href={`/g/${groupId}/attempts/${a.id}`}
              challenger={{ id: a.challenger_id, name: d.people.get(a.challenger_id)?.display_name ?? "Alguém", avatar: d.people.get(a.challenger_id)?.avatar }}
              me={me}
              battleName={a.challenge?.name ?? "Batalha"}
              victory={a.challenge?.victory_criteria}
              startedAt={a.started_at}
              hasEvidence={a.status === "awaiting_review"}
            />
          ))}
          {proofs.map((a) => (
            <IncomingProof
              key={a.id}
              href={`/g/${groupId}/attempts/${a.id}`}
              challenger={{ id: a.challenger_id, name: d.people.get(a.challenger_id)?.display_name ?? "Alguém", avatar: d.people.get(a.challenger_id)?.avatar }}
              challengeName={a.challenge?.name ?? "Desafio"}
              submittedAt={a.submitted_at ?? a.started_at}
            />
          ))}
        </div>
      ) : null}

      {doing.length ? (
        <ul className="mb-6 space-y-1">
          {doing.map((a) => (
            <li key={a.id}>
              <Link href={`/g/${groupId}/attempts/${a.id}`} className="flex items-center gap-2 py-1.5 text-[15px] text-fog">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-info" aria-hidden />
                <span className="min-w-0 flex-1 truncate">
                  {d.people.get(a.challenger_id)?.display_name.split(" ")[0]} está fazendo <span className="text-white">“{a.challenge?.name}”</span>
                </span>
                <span className="text-xs text-mist">{fmtRelative(a.started_at)}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      <h2 className="section-title mt-0">Seus desafios</h2>
      <ChallengeTabs
        counts={{ secret: individuals.length, battle: battleList.length }}
        secret={<ChallengeList kind="individual" items={individuals} usedIds={usedIds} groupId={groupId} />}
        battle={<ChallengeList kind="battle" items={battleList} usedIds={usedIds} groupId={groupId} />}
      />

      {history.length ? (
        <>
          <div className="mb-2 mt-7 flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold text-fog">Últimos desafiantes</h2>
            <Link href={`/g/${groupId}/history`} className="flex items-center gap-0.5 text-sm text-mist hover:text-fog">
              Histórico <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>
          <ul className="space-y-1">
            {history.map((a) => {
              const r = RESULT_TEXT[a.status] ?? { text: ATTEMPT_STATUS[a.status].label, cls: "text-mist" };
              return (
                <li key={a.id}>
                  <Link href={`/g/${groupId}/attempts/${a.id}`} className="flex items-center gap-2 py-1.5 text-[15px]">
                    <span className="min-w-0 flex-1 truncate text-fog">
                      {d.people.get(a.challenger_id)?.display_name} <span className={r.cls}>{r.text}</span>
                    </span>
                    <span className="text-xs text-mist">{fmtRelative(a.ended_at ?? a.started_at)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
    </>
  );
}

function ChallengeList({ kind, items, usedIds, groupId }: { kind: "individual" | "battle"; items: Tables<"challenges">[]; usedIds: Set<string>; groupId: string }) {
  return (
    <div className="card p-0">
      {items.length ? (
        <ul className="divide-y divide-white/[0.06]">
          {items.map((c) => {
            const used = usedIds.has(c.id);
            const paused = c.status !== "active";
            return (
              <li key={c.id} className="flex items-center gap-3 py-3 ps-4 pe-2">
                <div className={`min-w-0 flex-1 ${paused ? "opacity-55" : ""}`}>
                  {used ? (
                    <p className="truncate text-[15px] text-white">{c.name}</p>
                  ) : (
                    <Link href={`/g/${groupId}/leader/challenges/${c.id}`} className="block truncate text-[15px] text-white hover:text-gold">{c.name}</Link>
                  )}
                  <p className="text-xs text-mist">
                    {PROOF_TYPES[c.proof_type].label}
                    {paused ? ` · ${c.status === "draft" ? "rascunho" : "pausado"}` : ""}
                  </p>
                </div>
                <ActionForm action={challengeAdmin}>
                  <input type="hidden" name="group" value={groupId} />
                  <input type="hidden" name="id" value={c.id} />
                  <SubmitButton name="op" value={paused ? "active" : "inactive"} className="btn-ghost text-sm" pendingText={null}>
                    {paused ? "Ativar" : "Pausar"}
                  </SubmitButton>
                </ActionForm>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="px-4 pt-4 text-sm text-mist">
          {kind === "individual" ? "Nenhum ainda. Ninguém vê o conteúdo até sortear." : "Nenhuma ainda. Regras claras evitam discussão."}
        </p>
      )}
      <Link
        href={`/g/${groupId}/leader/challenges/new?kind=${kind}`}
        className="flex min-h-12 items-center gap-2 border-t border-white/[0.06] px-4 text-[15px] font-medium text-gold hover:bg-white/[0.02]"
      >
        <Plus className="h-4 w-4" strokeWidth={2} /> {kind === "individual" ? "Novo desafio secreto" : "Nova batalha"}
      </Link>
    </div>
  );
}
