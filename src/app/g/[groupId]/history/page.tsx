import { Link } from "@/components/link";
import { Chip, Empty, PageHeader } from "@/components/ui";
import { ATTEMPT_STATUS, BATTLE_RESULT, fmtDateTime } from "@/lib/game";
import { loadGroup } from "@/lib/group-data";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Histórico" };

export default async function HistoryPage({ params }: PageProps<"/g/[groupId]/history">) {
  const { groupId } = await params;
  const d = await loadGroup(groupId);
  const supabase = await createClient();
  const { data: attempts } = await supabase
    .from("attempts").select("*, challenge:challenges(name)").eq("group_id", groupId).order("started_at", { ascending: false }).limit(200);
  const tz = d.group.timezone;
  return (
    <>
      <PageHeader title="Histórico" back={`/g/${groupId}`} subtitle="Todas as tentativas da competição." />
      {!attempts?.length ? <Empty title="Nenhuma tentativa ainda" /> : (
        <ul className="space-y-2">
          {attempts.map((a) => (
            <li key={a.id}>
              <Link href={`/g/${groupId}/attempts/${a.id}`} className="card block py-3 card-hover">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium">{d.people.get(a.challenger_id)?.display_name} → {d.gymById.get(a.gym_id)?.name}</span>
                  <Chip tone={ATTEMPT_STATUS[a.status].tone}>{ATTEMPT_STATUS[a.status].label}</Chip>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-mist">
                  <span>{a.kind === "battle" ? "Batalha" : "Desafio secreto"}</span>
                  <span>{a.challenge?.name ?? "conteúdo oculto"}</span>
                </div>
                <div className="mt-1 text-xs text-mist">
                  Início {fmtDateTime(a.started_at, tz)}
                  {a.submitted_at ? ` · envio ${fmtDateTime(a.submitted_at, tz)}` : ""}
                  {a.reviewed_by ? ` · avaliado por ${d.people.get(a.reviewed_by)?.display_name}` : ""}
                  {a.battle_result ? ` · ${BATTLE_RESULT[a.battle_result]}` : ""}
                </div>
                {a.review_reason && a.status !== "approved" ? <p className="mt-1 text-xs text-bad">Motivo: {a.review_reason}</p> : null}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
