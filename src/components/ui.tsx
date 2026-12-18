import Image from "next/image";
import { Link } from "@/components/link";
import type { ReactNode } from "react";
import { avatarSrc, isAvatar } from "@/lib/avatars";
import type { Tone } from "@/lib/game";

/** Indicador de espera; herda a cor do texto. */
export function Spinner() {
  return <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-pulse" aria-hidden />;
}

const TONES: Record<Tone, string> = {
  muted: "bg-surface-2 text-mist",
  good: "bg-good/12 text-good",
  warn: "bg-warn/12 text-warn",
  bad: "bg-bad/12 text-bad",
  info: "bg-info/12 text-info",
  gold: "bg-gold/12 text-gold",
};

export function Chip({ tone = "muted", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${TONES[tone]}`}>
      {children}
    </span>
  );
}

const AVATAR_HUES = [12, 32, 145, 175, 200, 225, 265, 300, 330];

/** Avatar escolhido pelo jogador; sem um id da lista, mostra as iniciais com cor estável. */
export function Avatar({ name, id, avatar, size = 40, ring }: { name: string; id: string; avatar: string | null | undefined; size?: number; ring?: boolean }) {
  const ringClass = ring ? "ring-2 ring-gold ring-offset-2 ring-offset-ink" : "";
  if (isAvatar(avatar)) {
    return <Image src={avatarSrc(avatar)} alt="" width={size} height={size} unoptimized className={`shrink-0 select-none rounded-full bg-surface-2 object-cover ${ringClass}`} style={{ width: size, height: size }} />;
  }
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const hue = AVATAR_HUES[h % AVATAR_HUES.length];
  const initials = name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";
  return (
    <span
      className={`inline-grid shrink-0 select-none place-items-center rounded-full font-semibold ${ringClass}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38), background: `oklch(0.38 0.09 ${hue})`, color: `oklch(0.93 0.06 ${hue})` }}
      aria-hidden
    >
      {initials}
    </span>
  );
}

export function PageHeader({ title, back, subtitle, action }: { title: string; back?: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-start gap-2">
      {back ? (
        <Link href={back} className="-ml-2 mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full text-mist hover:bg-surface-2 hover:text-white" aria-label="Voltar">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="m15 18-6-6 6-6" /></svg>
        </Link>
      ) : null}
      <div className="min-w-0 flex-1 basis-48">
        <h1 className="text-[28px] font-bold leading-tight text-white">{title}</h1>
        {subtitle ? <div className="mt-0.5 text-sm text-mist">{subtitle}</div> : null}
      </div>
      {action ? <div className="ml-auto shrink-0">{action}</div> : null}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-dashed border-line px-5 py-10 text-center">
      <p className="font-medium text-fog">{title}</p>
      {children ? <div className="mt-1 text-sm text-mist">{children}</div> : null}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint ? <span className="hint block">{hint}</span> : null}
    </label>
  );
}

export function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] py-2.5 last:border-0">
      <dt className="shrink-0 text-sm text-mist">{label}</dt>
      <dd className="text-right text-sm text-fog">{children}</dd>
    </div>
  );
}

/** Marca do grupo: monograma discreto no lugar de emoji. */
/** Marca do app: hexágono (insígnia) + nome em fonte de título. */
export function Brand({ size = "md" }: { size?: "md" | "lg" }) {
  const hex = size === "lg" ? "h-9 w-9" : "h-6 w-6";
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 100 100" className={`${hex} shrink-0`} aria-hidden>
        <polygon points="50,4 90,27 90,73 50,96 10,73 10,27" fill="var(--color-gold)" />
        <polygon points="50,27 70,38.5 70,61.5 50,73 30,61.5 30,38.5" fill="var(--color-ink)" />
        <polygon points="50,40.5 58.2,45.25 58.2,54.75 50,59.5 41.8,54.75 41.8,45.25" fill="var(--color-ember)" />
      </svg>
      <span className={`font-display font-extrabold tracking-tight text-white ${size === "lg" ? "text-3xl" : "text-[19px]"}`}>challengers</span>
    </span>
  );
}

export function BackLink({ href, label = "Voltar" }: { href: string; label?: string }) {
  return (
    <Link href={href} className="-ml-1.5 mb-2 inline-flex min-h-10 items-center gap-1 pe-2 text-sm text-mist hover:text-fog">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden><path d="m15 18-6-6 6-6" /></svg>
      {label}
    </Link>
  );
}
