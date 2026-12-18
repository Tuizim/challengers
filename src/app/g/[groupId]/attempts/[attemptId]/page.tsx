import { Link } from "@/components/link";
import { notFound } from "next/navigation";
import { EyeOff, ScrollText } from "lucide-react";
import { abandonAttempt } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Insignia } from "@/components/insignia";
import { LoadingImage } from "@/components/loading-image";
import { ProofUploader } from "@/components/proof-uploader";
import { ReviewPanel } from "@/components/review-panel";
import { Avatar, Chip, InfoRow, PageHeader } from "@/components/ui";
import { insigniaName, ATTEMPT_STATUS, BATTLE_RESULT, CATEGORIES, fmtDateTime, KIND_LABEL, PROOF_TYPES } from "@/lib/game";
import { loadGroup } from "@/lib/group-data";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Desafio" };

export default async function AttemptPage({ params, searchParams }: PageProps<"/g/[groupId]/attempts/[attemptId]">) {
  const { groupId, attemptId } = await params;
  const { new: isNew } = await searchParams;
  const d = await loadGroup(groupId);
  const supabase = await createClient();
  const { data: a } = await supabase
    .from("attempts")
    .select("*, challenge:challenges(*)")
    .eq("id", attemptId)
    .eq("group_id", groupId)
    .maybeSingle();
  if (!a) notFound();

  const gym = d.gymById.get(a.gym_id)!;
  const cat = CATEGORIES[gym.category];
  const challenger = d.people.get(a.challenger_id);
  const leader = d.people.get(gym.leader_id);
  const isChallenger = a.challenger_id === d.user.id;
  const isLeader = gym.leader_id === d.user.id;
  const c = a.challenge; // null para terceiros em desafios secretos (RLS)
  const tz = d.group.timezone;
  const status = ATTEMPT_STATUS[a.status];

  let proofs: { id: string; mime: string; url: string | null }[] = [];
  if (isChallenger || isLeader) {
    const { data: rows } = await supabase.from("proofs").select("*").eq("attempt_id", a.id).order("created_at");
    if (rows?.length) {
      const { data: signed } = await supabase.storage.from("proofs").createSignedUrls(rows.map((r) => r.storage_path), 3600);
      proofs = rows.map((r, i) => ({ id: r.id, mime: r.mime_type, url: signed?.[i]?.signedUrl ?? null }));
    }
  }

  const canLeaderReview =
    isLeader &&
    (a.status === "awaiting_review" || (a.status === "in_progress" && (a.kind === "battle" || c?.proof_type === "in_person")));

  const leaderFirst = leader?.display_name.split(" ")[0] ?? "o líder";
  const challengerFirst = challenger?.display_name.split(" ")[0] ?? "O desafiante";
  const situation = (() => {
    if (isChallenger) {
      if (a.status === "in_progress") {
        if (isNew && a.kind === "individual") return "Seu desafio foi sorteado. Leia com atenção antes de começar.";
        if (a.kind === "battle") return `Combine a disputa com ${leaderFirst}. Quem registra o resultado é ${leaderFirst}.`;
        return c?.proof_type === "in_person" ? `Quando terminar, avise aqui e ${leaderFirst} confirma pessoalmente.` : "Quando terminar, envie a comprovação aqui embaixo.";
      }
      if (a.status === "awaiting_review") return `Recebido. Agora é com ${leaderFirst}: você vai ser avisado quando sair a avaliação.`;
      if (a.status === "rejected") return a.kind === "battle" ? `Não foi desta vez. Dá para desafiar ${leaderFirst} de novo em outro dia.` : `${leaderFirst} não aprovou desta vez. Veja o motivo e tente de novo em outro dia.`;
      if (a.status === "abandoned") return "Você desistiu desta tentativa. Ela fica no histórico.";
      return "Esta tentativa foi cancelada.";
    }
    if (isLeader) {
      if (a.status === "awaiting_review") return `${challengerFirst} enviou a comprovação. Confira e decida.`;
      if (a.status === "in_progress") return a.kind === "battle" ? `${challengerFirst} aceitou esta batalha. Depois da disputa, registre o resultado.` : `${challengerFirst} está fazendo este desafio. Você será avisado quando chegar a comprovação.`;
      return `Tentativa de ${challengerFirst} — ${status.label.toLowerCase()}.`;
    }
    return `Tentativa de ${challengerFirst} em ${gym.name} — ${status.label.toLowerCase()}.`;
  })();

  return (
    <>
      <PageHeader
        title={c ? c.name : "Desafio secreto"}
        back={isLeader ? `/g/${groupId}/leader` : `/g/${groupId}/gyms/${gym.id}`}
        subtitle={<span>{KIND_LABEL[a.kind]} · <span style={{ color: cat.color }}>{gym.name}</span></span>}
      />

      {a.status === "approved" ? (
        <div className="card-accent mb-4 flex flex-col items-center py-6 text-center">
          <Insignia category={gym.category} size={96} animate />
          <p className="mt-3 text-lg font-semibold text-white">{isChallenger ? `A ${insigniaName(gym.category)} é sua.` : `${challenger?.display_name} venceu ${gym.name}.`}</p>
          <p className="text-sm text-mist">{isChallenger ? "Ela já está na sua coleção e ninguém tira." : insigniaName(gym.category)}</p>
        </div>
      ) : (
        <p className={`mb-4 rounded-xl px-4 py-3 text-[15px] ${isNew && isChallenger ? "animate-float-up bg-gold/10 text-gold" : "bg-surface-2 text-fog"}`} aria-live="polite">
          {situation}
        </p>
      )}

      <section className="card">
        {a.battle_result ? (
          <div className="mb-3"><Chip tone={a.battle_result === "win" ? "good" : "muted"}>{BATTLE_RESULT[a.battle_result]}</Chip></div>
        ) : null}
        {c ? (
          <>
            <p className="whitespace-pre-line text-fog">{c.description}</p>
            {c.rules ? (
              <>
                <h3 className="mt-4 text-sm font-semibold text-white">Regras</h3>
                <p className="whitespace-pre-line text-sm text-fog">{c.rules}</p>
              </>
            ) : null}
            <h3 className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-white"><ScrollText className="h-4 w-4 text-gold" /> Critérios de conclusão</h3>
            <p className="whitespace-pre-line text-sm text-fog">{c.criteria}</p>
            <dl className="mt-3">
              {c.victory_criteria ? <InfoRow label="Critério de vitória">{c.victory_criteria}</InfoRow> : null}
              <InfoRow label="Comprovação">{PROOF_TYPES[c.proof_type].label}</InfoRow>
              {c.conditions ? <InfoRow label="Condições">{c.conditions}</InfoRow> : null}
            </dl>
          </>
        ) : (
          <p className="flex items-center gap-2 text-sm text-mist"><EyeOff className="h-4 w-4" /> O conteúdo deste desafio individual é visível apenas para o desafiante e o líder.</p>
        )}
        <dl className="mt-3 border-t border-white/[0.06] pt-1">
          {!isChallenger ? <InfoRow label="Desafiante"><span className="inline-flex items-center gap-1.5"><Avatar avatar={challenger?.avatar} name={challenger?.display_name ?? "?"} id={a.challenger_id} size={20} /> {challenger?.display_name}</span></InfoRow> : null}
          {!isLeader ? <InfoRow label="Líder">{leader?.display_name}</InfoRow> : null}
          <InfoRow label="Início">{fmtDateTime(a.started_at, tz)}</InfoRow>
          {a.submitted_at ? <InfoRow label="Envio da comprovação">{fmtDateTime(a.submitted_at, tz)}</InfoRow> : null}
          {a.reviewed_at ? <InfoRow label="Avaliação">{fmtDateTime(a.reviewed_at, tz)} por {d.people.get(a.reviewed_by ?? "")?.display_name ?? "—"}</InfoRow> : null}
        </dl>
        {a.review_reason ? (
          <div className={`mt-3 rounded-xl px-3 py-2.5 text-sm ${a.status === "approved" ? "bg-good/10 text-good" : "bg-bad/10 text-bad"}`}>
            <b>{a.status === "approved" ? "Comentário" : "Motivo"}:</b> {a.review_reason}
          </div>
        ) : null}
      </section>

      {(isChallenger || isLeader) && (proofs.length || a.proof_note) ? (
        <>
          <h2 className="section-title">Comprovação</h2>
          <div className="card space-y-3">
            {a.proof_note ? <p className="whitespace-pre-line text-sm text-fog">“{a.proof_note}”</p> : null}
            <div className="grid grid-cols-2 gap-2">
              {proofs.map((p) =>
                !p.url ? null : p.mime.startsWith("video") ? (
                  <video key={p.id} src={p.url} controls playsInline className="col-span-2 w-full rounded-xl bg-black" />
                ) : (
                  <a key={p.id} href={p.url} target="_blank" rel="noreferrer" className="relative block aspect-square overflow-hidden rounded-xl border border-line">
                    <LoadingImage src={p.url} alt="Comprovação enviada" className="aspect-square w-full object-cover" />
                  </a>
                ),
              )}
            </div>
          </div>
        </>
      ) : null}

      {isChallenger && a.status === "in_progress" && c ? (
        <>
          <h2 className="section-title">{a.kind === "battle" ? "Evidências (opcional)" : "Comprovação"}</h2>
          <div className="card">
            <ProofUploader groupId={groupId} attemptId={a.id} proofType={c.proof_type} />
          </div>
          <ActionForm action={abandonAttempt} className="mt-4">
            <input type="hidden" name="group" value={groupId} />
            <input type="hidden" name="attempt" value={a.id} />
            <SubmitButton className="btn-ghost w-full text-sm" pendingText="Registrando…">Desistir desta tentativa</SubmitButton>
            <p className="hint text-center">Desistir fica no histórico e não libera outro desafio hoje.</p>
          </ActionForm>
        </>
      ) : null}

      {isChallenger && (a.status === "rejected" || a.status === "abandoned") && d.group.status === "active" ? (
        <Link href={`/g/${groupId}/gyms/${gym.id}`} className="btn-secondary mt-4 w-full">Tentar novamente em outro dia</Link>
      ) : null}

      {canLeaderReview ? (
        <>
          <h2 className="section-title">{a.kind === "battle" ? "Como terminou?" : "Sua decisão"}</h2>
          <div className="card">
            <ReviewPanel groupId={groupId} attemptId={a.id} kind={a.kind} />
          </div>
        </>
      ) : null}
    </>
  );
}
