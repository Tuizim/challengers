import { Link } from "@/components/link";
import { ArrowRight, Check, ChevronRight } from "lucide-react";
import { groupAdmin } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { CopyInvite } from "@/components/copy-invite";
import { FeedPosts } from "@/components/feed-posts";
import { IncomingBattle } from "@/components/incoming";
import { Avatar } from "@/components/ui";
import { CATEGORIES } from "@/lib/game";
import { loadFeed } from "@/lib/feed-data";
import { loadGroup, type GroupData } from "@/lib/group-data";
import { setupStep, type NextStep } from "@/lib/next-step";
import { createClient } from "@/lib/supabase/server";

export default async function GroupFeed({ params, searchParams }: PageProps<"/g/[groupId]">) {
  const { groupId } = await params;
  const sp = await searchParams;
  const before = typeof sp.antes === "string" ? sp.antes : undefined;
  const d = await loadGroup(groupId);
  const supabase = await createClient();

  const [feed, { data: readiness }, { data: leaderQueue }, { data: mine }] = await Promise.all([
    loadFeed(groupId, d.user.id, { before }),
    supabase.rpc("competition_readiness", { p_group: groupId }),
    d.myGym
      ? supabase.from("attempts").select("id, status, kind, challenger_id, started_at, challenge:challenges(name, victory_criteria)").eq("gym_id", d.myGym.id).in("status", ["in_progress", "awaiting_review"]).order("submitted_at", { ascending: true, nullsFirst: false })
      : Promise.resolve({ data: [] }),
    supabase.from("attempts").select("id, status, gym_id, challenge:challenges(name)").eq("group_id", groupId).eq("challenger_id", d.user.id).in("status", ["in_progress", "awaiting_review"]),
  ]);

  const incomingBattles = d.group.status === "active" ? (leaderQueue ?? []).filter((a) => a.kind === "battle") : [];
  const step = d.group.status === "setup" ? setupStep(d, readiness ?? []) : null;
  const doing = (mine ?? []).filter((a) => a.status === "in_progress");

  return (
    <div>
      {incomingBattles.length ? (
        <div className="mt-4 space-y-3">
          {incomingBattles.map((a) => (
            <IncomingBattle
              key={a.id}
              href={`/g/${groupId}/attempts/${a.id}`}
              challenger={{ id: a.challenger_id, name: d.people.get(a.challenger_id)?.display_name ?? "Alguém", avatar: d.people.get(a.challenger_id)?.avatar }}
              me={{ id: d.user.id, name: d.people.get(d.user.id)?.display_name ?? "Você", avatar: d.people.get(d.user.id)?.avatar }}
              battleName={a.challenge?.name ?? "Batalha"}
              victory={a.challenge?.victory_criteria}
              startedAt={a.started_at}
              hasEvidence={a.status === "awaiting_review"}
            />
          ))}
        </div>
      ) : null}

      {step ? <NextStepCard step={step} groupId={groupId} /> : null}

      {doing.map((a) => (
        <Link key={a.id} href={`/g/${groupId}/attempts/${a.id}`} className="card card-hover mt-4 flex items-center gap-3 py-3">
          <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-info opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-info" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-medium text-white">{a.challenge?.name ?? "Seu desafio"}</span>
            <span className="block text-sm text-mist">Em andamento · envie a comprovação</span>
          </span>
          <ArrowRight className="h-4 w-4 text-mist" strokeWidth={2} />
        </Link>
      ))}

      {d.group.status === "setup" ? <SetupSections d={d} readiness={readiness ?? []} /> : null}


      {feed.items.length ? (
        <FeedPosts d={d} items={feed.items} />
      ) : (
        <p className="py-10 text-center text-[15px] text-mist">
          Quando alguém mandar uma comprovação, ela aparece aqui.
        </p>
      )}

      {feed.nextBefore ? (
        <div className="mt-5 text-center">
          <Link href={`/g/${groupId}?${new URLSearchParams({ antes: feed.nextBefore })}`} className="btn-secondary btn-sm">
            Ver mais antigos
          </Link>
        </div>
      ) : null}

      {d.group.status !== "active" ? (
        <ActionForm action={groupAdmin} className="mt-8 text-center">
          <input type="hidden" name="group" value={groupId} />
          <SubmitButton name="op" value="leave" className="btn-ghost text-sm" pendingText="Saindo…">Sair do grupo</SubmitButton>
        </ActionForm>
      ) : null}
    </div>
  );
}

function NextStepCard({ step, groupId }: { step: NextStep; groupId: string }) {
  return (
    <section className={`${step.tone === "accent" ? "card-accent" : "card"} animate-float-up p-5`} aria-live="polite">
      <h1 className="text-[21px] font-semibold leading-snug tracking-tight text-white text-balance">{step.title}</h1>
      {step.body ? <p className="mt-1.5 text-[15px] leading-relaxed text-fog/90 text-pretty">{step.body}</p> : null}
      {step.cta ? (
        <Link href={step.cta.href} className={`${step.tone === "accent" ? "btn-primary" : "btn-secondary"} mt-4 w-full ps-5 pe-4`}>
          {step.cta.label} <ArrowRight className="h-4 w-4" strokeWidth={2} />
        </Link>
      ) : null}
      {step.startCompetition ? (
        <ActionForm action={groupAdmin} className="mt-4">
          <input type="hidden" name="group" value={groupId} />
          <input type="hidden" name="op" value="start" />
          <SubmitButton pendingText="Abrindo os ginásios…">Começar a competição</SubmitButton>
        </ActionForm>
      ) : null}
    </section>
  );
}

function SectionHeader({ title, href, linkLabel, aside }: { title: string; href?: string; linkLabel?: string; aside?: React.ReactNode }) {
  return (
    <div className="mb-2 mt-7 flex items-baseline justify-between">
      <h2 className="text-[15px] font-semibold text-fog">{title}</h2>
      {aside}
      {href ? (
        <Link href={href} className="flex items-center gap-0.5 text-sm text-mist hover:text-fog">
          {linkLabel} <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
        </Link>
      ) : null}
    </div>
  );
}

function SetupSections({ d, readiness }: { d: GroupData; readiness: { user_id: string; display_name: string; has_gym: boolean; active_individual: number; active_battles: number }[] }) {
  const ready = readiness.filter((r) => r.has_gym && r.active_individual > 0 && r.active_battles > 0).length;
  return (
    <>
      <SectionHeader title="Quem já está pronto" aside={<span className="text-sm tabular-nums text-mist">{ready} de {readiness.length}</span>} />
      <ul className="card divide-y divide-white/[0.06] py-1">
        {readiness.map((r) => {
          const gym = d.gyms.find((g) => g.leader_id === r.user_id);
          const ok = r.has_gym && r.active_individual > 0 && r.active_battles > 0;
          const missing = !r.has_gym ? "Escolhendo a categoria" : !r.active_individual ? "Falta um desafio secreto" : !r.active_battles ? "Falta uma batalha" : null;
          return (
            <li key={r.user_id} className="flex items-center gap-3 py-2.5">
              <Avatar avatar={d.people.get(r.user_id)?.avatar} name={r.display_name} id={r.user_id} size={34} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] text-fog">{r.user_id === d.user.id ? "Você" : r.display_name}</p>
                <p className="truncate text-xs text-mist">
                  {gym ? <span style={{ color: CATEGORIES[gym.category].color }}>{CATEGORIES[gym.category].label}</span> : null}
                  {gym && missing ? " · " : ""}{missing}
                </p>
              </div>
              {ok ? <Check className="h-5 w-5 text-good" strokeWidth={2} aria-label="pronto" /> : <span className="h-2 w-2 rounded-full bg-mist/40" aria-label="pendente" />}
              {d.isOwner && r.user_id !== d.user.id ? (
                <ActionForm action={groupAdmin}>
                  <input type="hidden" name="group" value={d.group.id} />
                  <input type="hidden" name="user" value={r.user_id} />
                  <SubmitButton name="op" value="remove" className="btn-ghost -mr-2 text-sm" pendingText={null}>Remover</SubmitButton>
                </ActionForm>
              ) : null}
            </li>
          );
        })}
      </ul>

      {d.isOwner ? (
        <>
          <SectionHeader title="Convide a turma" />
          <div className="card">
            {d.group.invite_active ? <CopyInvite code={d.group.invite_code} /> : <p className="text-[15px] text-mist">O convite está desativado. Ninguém novo consegue entrar.</p>}
            <ActionForm action={groupAdmin} className="mt-2 flex justify-center gap-1">
              <input type="hidden" name="group" value={d.group.id} />
              <SubmitButton name="op" value="regenerate" className="btn-ghost text-sm" pendingText={null}>{d.group.invite_active ? "Trocar código" : "Gerar novo convite"}</SubmitButton>
              {d.group.invite_active ? <SubmitButton name="op" value="revoke" className="btn-ghost text-sm" pendingText={null}>Desativar convite</SubmitButton> : null}
            </ActionForm>
          </div>
        </>
      ) : null}
    </>
  );
}
