"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Hourglass } from "lucide-react";

const pad = (n: number) => String(n).padStart(2, "0");

function split(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { h: Math.floor(s / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

/**
 * Contagem regressiva até o próximo desafio liberar.
 * Recebe o "agora" do servidor para o primeiro render bater com o do cliente
 * (sem erro de hidratação) e depois passa a contar com o relógio do aparelho.
 */
export function NextChallengeTimer({
  target,
  serverNow,
  timezone,
  compact = false,
}: {
  target: string;
  serverNow: number;
  timezone: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const end = new Date(target).getTime();
  const [remaining, setRemaining] = useState(end - serverNow);

  useEffect(() => {
    const offset = serverNow - Date.now(); // corrige relógio do aparelho adiantado/atrasado
    const tick = () => {
      const left = end - (Date.now() + offset);
      setRemaining(left);
      if (left <= 0) {
        clearInterval(id);
        router.refresh();
      }
    };
    const id = setInterval(tick, 1000);
    tick();
    return () => clearInterval(id);
  }, [end, serverNow, router]);

  const { h, m, s } = split(remaining);
  const at = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: timezone }).format(new Date(end));
  const done = remaining <= 0;
  const label = done ? "Liberando…" : `Próximo desafio em ${h} horas, ${m} minutos e ${s} segundos`;

  if (compact) {
    return (
      <div className="card flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold/12 text-gold">
          <Hourglass className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-mist">Você já iniciou um desafio hoje. Próximo em</p>
          <p className="text-xl font-semibold tabular-nums text-white" aria-label={label}>
            {pad(h)}:{pad(m)}:{pad(s)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <section className="card-accent px-5 py-6 text-center" aria-label={label} role="timer">
      <p className="flex items-center justify-center gap-2 text-sm font-medium text-gold">
        <Hourglass className="h-4 w-4" strokeWidth={2} aria-hidden />
        Próximo desafio em
      </p>

      <div className="mt-3 flex items-start justify-center gap-1.5" aria-hidden>
        <Unit value={pad(h)} label="horas" />
        <Colon />
        <Unit value={pad(m)} label="min" />
        <Colon />
        <Unit value={pad(s)} label="seg" muted />
      </div>

      <p className="mt-4 text-[15px] text-fog">
        {done ? "Liberando os ginásios…" : <>Os ginásios liberam às <b className="font-semibold text-white">{at}</b>. Enquanto isso, planeje qual enfrentar.</>}
      </p>
    </section>
  );
}

function Unit({ value, label, muted }: { value: string; label: string; muted?: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <span
        className={`grid h-[72px] w-[76px] place-items-center rounded-2xl bg-night text-[44px] font-semibold leading-none tracking-tight tabular-nums shadow-[0_0_0_1px_oklch(1_0_0/0.08)] ${muted ? "text-fog" : "text-white"}`}
      >
        {value}
      </span>
      <span className="mt-1.5 text-xs text-mist">{label}</span>
    </div>
  );
}

function Colon() {
  return <span className="mt-4 text-3xl font-semibold leading-none text-mist/60">:</span>;
}
