import { saveChallenge } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Field } from "@/components/ui";
import { PROOF_TYPES, type ChallengeKind, type ProofType, type Tables } from "@/lib/game";

export function ChallengeForm({ groupId, gymId, kind, challenge }: { groupId: string; gymId: string; kind: ChallengeKind; challenge?: Tables<"challenges"> }) {
  const battle = kind === "battle";
  return (
    <ActionForm action={saveChallenge} className="card space-y-5">
      <input type="hidden" name="group" value={groupId} />
      <input type="hidden" name="gym" value={gymId} />
      <input type="hidden" name="kind" value={kind} />
      {challenge ? <input type="hidden" name="id" value={challenge.id} /> : null}

      <Field label="Nome">
        <input className="input" name="name" defaultValue={challenge?.name} maxLength={80} minLength={2} required placeholder={battle ? "Ex.: Duelo de lances livres" : "Ex.: 50 flexões"} />
      </Field>
      <Field label="Descrição">
        <textarea className="input" name="description" defaultValue={challenge?.description} maxLength={2000} required placeholder="O que o desafiante precisa fazer?" />
      </Field>
      {battle ? (
        <>
          <Field label="Regras">
            <textarea className="input" name="rules" defaultValue={challenge?.rules ?? ""} maxLength={2000} required placeholder="Ex.: cada participante realiza 10 arremessos." />
          </Field>
          <Field label="Critério de vitória">
            <input className="input" name="victory_criteria" defaultValue={challenge?.victory_criteria ?? ""} maxLength={1000} required placeholder="Ex.: vence quem acertar mais." />
          </Field>
        </>
      ) : null}
      <Field label="Critérios de conclusão" hint="Descreva objetivamente o que será considerado uma execução válida.">
        <textarea className="input" name="criteria" defaultValue={challenge?.criteria} maxLength={2000} required placeholder={"- Realizar 50 flexões\n- Executar o movimento corretamente\n- Vídeo mostrando a execução completa"} />
      </Field>


      <Field label="Tipo de comprovação">
        <select name="proof_type" className="input" defaultValue={challenge?.proof_type ?? "photo"}>
          {(Object.keys(PROOF_TYPES) as ProofType[]).map((k) => <option key={k} value={k}>{PROOF_TYPES[k].label}</option>)}
        </select>
      </Field>

      <div>
        <Field label="Status">
          <select name="status" className="input" defaultValue={challenge?.status ?? "active"}>
            {!challenge || challenge.status === "draft" ? <option value="draft">Rascunho</option> : null}
            <option value="active">Ativo</option>
            <option value="inactive">Inativo</option>
          </select>
        </Field>
      </div>
      <Field label={battle ? "Condições de realização (opcional)" : "Observações (opcional)"}>
        <input className="input" name="conditions" defaultValue={challenge?.conditions ?? ""} maxLength={1000} placeholder={battle ? "Ex.: na quadra do bairro, aos sábados" : ""} />
      </Field>

      {!battle ? (
        <p className="rounded-xl bg-surface-2 px-3 py-2.5 text-sm text-mist">
          Desafios secretos só aparecem para quem sortear. Ter mais de um por dificuldade deixa o sorteio imprevisível.
        </p>
      ) : (
        <p className="rounded-xl bg-surface-2 px-3 py-2.5 text-sm text-mist">Batalhas são públicas: todo mundo lê as regras antes de aceitar.</p>
      )}
      <SubmitButton pendingText="Salvando…">{challenge ? "Salvar alterações" : battle ? "Cadastrar batalha" : "Cadastrar desafio"}</SubmitButton>
    </ActionForm>
  );
}
