"use client";

import { useState } from "react";
import { saveGym } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Insignia } from "@/components/insignia";
import { CATEGORIES, CATEGORY_KEYS, insigniaName, type Category, type Tables } from "@/lib/game";

/**
 * Fundar/editar ginásio: a escolha é a própria insígnia.
 * Grade de insígnias (sem cartões), prévia grande da escolhida, nome opcional.
 */
export function GymForm({
  groupId,
  gym,
  taken,
  locked,
}: {
  groupId: string;
  gym: Tables<"gyms"> | null;
  taken: Record<string, string>;
  locked: boolean;
}) {
  const [category, setCategory] = useState<Category | null>(gym?.category ?? null);
  const [naming, setNaming] = useState(false);
  const defaultName = category ? `Ginásio de ${CATEGORIES[category].label}` : "";
  // Nome atual só conta como "personalizado" se não for o automático.
  const customName = gym && gym.name !== `Ginásio de ${CATEGORIES[gym.category].label}` ? gym.name : "";
  const showName = !!gym || naming;

  return (
    <ActionForm action={saveGym}>
      <input type="hidden" name="group" value={groupId} />

      {/* Prévia */}
      <div className="flex min-h-[176px] flex-col items-center justify-center text-center" aria-live="polite">
        {category ? (
          <>
            <Insignia key={category} category={category} size={96} animate />
            <p className="mt-3 text-lg font-semibold text-white">{insigniaName(category)}</p>
            <p className="text-sm text-mist">É ela que os outros vão tentar conquistar.</p>
          </>
        ) : (
          <>
            <div className="grid h-24 w-24 place-items-center">
              <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
                <polygon points="50,3 91,26 91,74 50,97 9,74 9,26" fill="none" stroke="var(--color-line)" strokeWidth="3" strokeDasharray="6 5" />
              </svg>
            </div>
            <p className="mt-3 text-lg font-semibold text-white">Escolha sua insígnia</p>
            <p className="text-sm text-mist">Cada categoria só pode ter um líder.</p>
          </>
        )}
      </div>

      {/* Grade de categorias */}
      {locked ? (
        <>
          <input type="hidden" name="category" value={gym?.category} />
          <p className="mt-2 text-center text-sm text-mist">A categoria não muda depois que a competição começa.</p>
        </>
      ) : (
        <fieldset className="mt-5">
          <legend className="sr-only">Categoria</legend>
          <div className="grid grid-cols-5 gap-x-1 gap-y-4">
            {CATEGORY_KEYS.map((k) => {
              const c = CATEGORIES[k];
              const owner = gym?.category === k ? undefined : taken[k];
              const selected = category === k;
              return (
                <label
                  key={k}
                  className={`group flex flex-col items-center gap-1.5 rounded-xl py-1 [-webkit-tap-highlight-color:transparent] ${owner ? "cursor-not-allowed" : "cursor-pointer"}`}
                >
                  <input
                    type="radio"
                    name="category"
                    value={k}
                    checked={selected}
                    onChange={() => setCategory(k)}
                    disabled={!!owner}
                    required
                    className="peer sr-only"
                  />
                  <span
                    className={`rounded-full transition-[opacity,transform] duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold ${
                      selected ? "scale-110 opacity-100" : owner ? "opacity-40" : "opacity-55 group-hover:opacity-90"
                    }`}
                  >
                    <Insignia category={k} earned={!owner} size={50} title={owner ? `${c.label}, já escolhida por ${owner}` : c.label} />
                  </span>
                  <span className={`max-w-full truncate text-[11px] leading-tight ${selected ? "font-semibold text-white" : "text-mist"}`}>
                    {owner ? owner.split(" ")[0] : c.label}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Nome (opcional) */}
      <div className="mt-6">
        {showName ? (
          <label className="block">
            <span className="label">Nome do ginásio <span className="font-normal text-mist">(opcional)</span></span>
            <input
              className="input"
              name="name"
              defaultValue={customName}
              maxLength={60}
              placeholder={defaultName || "Ginásio de …"}
              autoFocus={naming && !gym}
            />
          </label>
        ) : (
          <button type="button" onClick={() => setNaming(true)} className="text-sm text-mist underline decoration-line underline-offset-4 hover:text-fog">
            Quer dar um nome próprio ao ginásio?
          </button>
        )}
        {gym ? (
          <label className="mt-4 block">
            <span className="label">Recado para os desafiantes <span className="font-normal text-mist">(opcional)</span></span>
            <textarea className="input" name="description" defaultValue={gym.description ?? ""} maxLength={500} placeholder="Ex.: Só os fortes saem com a insígnia." />
          </label>
        ) : null}
      </div>

      <div className="mt-6">
        <SubmitButton pendingText="Salvando…" disabled={!category}>
          {gym ? "Salvar" : category ? "Fundar ginásio" : "Escolha uma categoria"}
        </SubmitButton>
      </div>
    </ActionForm>
  );
}
