"use client";

import { Link } from "@/components/link";
import { useRef } from "react";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { GROUP_STATUS, type GroupStatus } from "@/lib/game";

type League = { id: string; name: string; status: GroupStatus };

/** Nome da liga atual no topo; abre a lista para trocar de liga. */
export function LeagueSwitcher({ current, leagues }: { current: League; leagues: League[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        aria-haspopup="dialog"
        aria-label={`${current.name}: trocar de liga`}
        className="-ml-2 flex min-h-10 min-w-0 items-center gap-1.5 rounded-full px-2 hover:bg-surface-2"
      >
        <span className="truncate font-display text-[19px] font-bold tracking-tight text-white">{current.name}</span>
        <ChevronsUpDown className="h-4 w-4 shrink-0 text-mist" aria-hidden />
      </button>
      <dialog
        ref={ref}
        aria-labelledby="league-switcher-title"
        className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-transparent bg-surface p-0 text-left text-fog shadow-[0_0_0_1px_oklch(1_0_0/0.1)] backdrop:bg-black/70"
        onClick={(e) => e.target === ref.current && close()}
      >
        <div className="p-5">
          <h2 id="league-switcher-title" className="text-lg font-semibold text-white">Trocar de liga</h2>
          <ul className="-mx-2 mt-3 max-h-[50dvh] overflow-y-auto">
            {leagues.map((l) => {
              const active = l.id === current.id;
              return (
                <li key={l.id}>
                  <Link
                    href={`/g/${l.id}`}
                    onClick={close}
                    aria-current={active ? "true" : undefined}
                    className={`flex min-h-14 items-center gap-3 rounded-xl px-3 py-2 ${active ? "bg-surface-2" : "hover:bg-surface-2"}`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-white">{l.name}</span>
                      <span className="block text-sm text-mist">{GROUP_STATUS[l.status].label}</span>
                    </span>
                    {active ? <Check className="h-5 w-5 shrink-0 text-gold" aria-hidden /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link href="/" onClick={close} className="btn-secondary mt-4 w-full">
            <Plus className="h-4 w-4" aria-hidden /> Criar ou entrar em outra liga
          </Link>
          <button type="button" onClick={close} className="btn-ghost mt-1 w-full">Fechar</button>
        </div>
      </dialog>
    </>
  );
}
