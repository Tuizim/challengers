"use client";

import { useState } from "react";
import { EyeOff, Swords } from "lucide-react";
import { StartDialog } from "@/components/start-dialog";
import { PROOF_TYPES, type ProofType } from "@/lib/game";

type Battle = {
  id: string;
  name: string;
  description: string;
  rules: string | null;
  victory_criteria: string | null;
  criteria: string;
  proof_type: ProofType;
  conditions: string | null;
};

export function ChallengePicker({
  groupId,
  gymId,
  leaderName,
  secretCount,
  battles,
  canStart,
}: {
  groupId: string;
  gymId: string;
  leaderName: string;
  secretCount: number;
  battles: Battle[];
  canStart: boolean;
}) {
  const [mode, setMode] = useState<"secret" | "battle">(secretCount > 0 || !battles.length ? "secret" : "battle");
  const [battleId, setBattleId] = useState<string | null>(battles[0]?.id ?? null);
  const battle = battles.find((b) => b.id === battleId);
  const leaderFirst = leaderName.split(" ")[0];

  return (
    <section>
      <h2 className="text-lg font-semibold text-white">Como você quer enfrentar {leaderFirst}?</h2>

      <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-night p-1" role="tablist" aria-label="Modalidade">
        {([
          ["secret", "Desafio secreto", EyeOff],
          ["battle", "Batalha", Swords],
        ] as const).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            onClick={() => setMode(key)}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-[10px] text-sm font-medium transition-colors ${
              mode === key ? "bg-surface-2 text-white shadow-[0_0_0_1px_oklch(1_0_0/0.08)]" : "text-mist hover:text-fog"
            }`}
          >
            <Icon className="h-4 w-4" strokeWidth={mode === key ? 2 : 1.75} aria-hidden />
            {label}
          </button>
        ))}
      </div>

      {mode === "secret" ? (
        <div className="animate-float-up mt-4" role="tabpanel">
          <p className="text-[15px] text-fog">
            O jogo sorteia uma tarefa entre os desafios de {leaderFirst}. Ela só aparece <b className="font-semibold text-white">depois</b> que você confirmar.
          </p>
          <div className="mt-4">
            {secretCount ? (
              <StartDialog
                trigger={<>Sortear desafio</>}
                disabled={!canStart}
                title="Pronto para o sorteio?"
                confirmLabel="Sortear"
                fields={{ group: groupId, gym: gymId, kind: "individual" }}
              >
                <p>
                  Um desafio do ginásio de {leaderFirst} vai ser sorteado. Você só vê o que é depois de confirmar, e não dá para sortear de novo.
                </p>
              </StartDialog>
            ) : (
              <p className="text-sm text-mist">{leaderFirst} ainda não tem desafios secretos ativos.</p>
            )}
          </div>
        </div>
      ) : (
        <div className="animate-float-up mt-4" role="tabpanel">
          <p className="text-[15px] text-fog">Você contra {leaderFirst}, com regras conhecidas. Só a vitória vale a insígnia.</p>
          {battles.length ? (
            <div className="mt-3 space-y-2" role="radiogroup" aria-label="Batalhas">
              {battles.map((b) => {
                const selected = battleId === b.id;
                return (
                  <div
                    key={b.id}
                    className={`rounded-xl transition-[box-shadow,background-color] ${selected ? "bg-surface-2 shadow-[0_0_0_1.5px_var(--color-gold)]" : "bg-surface shadow-[0_0_0_1px_oklch(1_0_0/0.08)]"}`}
                  >
                    <button type="button" role="radio" aria-checked={selected} onClick={() => setBattleId(b.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${selected ? "border-gold" : "border-line"}`}>
                        {selected ? <span className="h-2.5 w-2.5 rounded-full bg-gold" /> : null}
                      </span>
                      <span className="flex-1 text-[15px] font-medium text-white">{b.name}</span>
                    </button>
                    {selected ? (
                      <div className="animate-float-up space-y-3 px-4 pb-4 ps-12 text-sm">
                        <p className="text-fog">{b.description}</p>
                        <Detail label="Regras">{b.rules}</Detail>
                        <Detail label="Quem vence">{b.victory_criteria}</Detail>
                        <Detail label="Como comprovar">{PROOF_TYPES[b.proof_type].label}</Detail>
                        {b.conditions ? <Detail label="Onde e quando">{b.conditions}</Detail> : null}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-3 text-sm text-mist">{leaderFirst} ainda não abriu nenhuma batalha.</p>
          )}
          {battle ? (
            <div className="mt-4">
              <StartDialog
                trigger={<>Aceitar “{battle.name}”</>}
                disabled={!canStart}
                title={`Desafiar ${leaderFirst}?`}
                confirmLabel="Aceitar batalha"
                fields={{ group: groupId, gym: gymId, kind: "battle", battle: battle.id }}
              >
                <p>
                  Vocês vão disputar <b className="text-white">“{battle.name}”</b>. Combinem o dia; {leaderFirst} registra o resultado. Empate ou derrota: dá para tentar de novo em outro dia.
                </p>
              </StartDialog>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium text-mist">{label}</p>
      <p className="whitespace-pre-line text-fog">{children}</p>
    </div>
  );
}
