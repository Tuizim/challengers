import type { ReactNode } from "react";

/** Bloco de esqueleto: tamanho e forma vêm por className. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <span className={`skeleton block ${className}`} />;
}

/** Envolve o esqueleto de uma tela: um aviso só para leitor de tela, formas ocultas. */
export function SkeletonScreen({ children }: { children: ReactNode }) {
  return (
    <div role="status">
      <span className="sr-only">Carregando…</span>
      <div aria-hidden>{children}</div>
    </div>
  );
}

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Mesma altura do PageHeader. */
export function TitleSkeleton({ back, subtitle = true }: { back?: boolean; subtitle?: boolean }) {
  return (
    <div className="mb-4 flex items-start gap-2">
      {back ? <Skeleton className="mt-0.5 h-10 w-10 shrink-0 rounded-full" /> : null}
      <div className="min-w-0 flex-1">
        <Skeleton className="my-1 h-[27px] w-40" />
        {subtitle ? <Skeleton className="mt-1.5 h-3.5 w-56 max-w-full" /> : null}
      </div>
    </div>
  );
}

/** Linha com imagem redonda, duas linhas de texto e um valor à direita. */
function Row({ media = 36, trailing = true }: { media?: number; trailing?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      {media ? <span className="skeleton block shrink-0 rounded-full" style={{ width: media, height: media }} /> : null}
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-3.5 w-2/5" />
        <Skeleton className="h-3 w-3/5" />
      </div>
      {trailing ? <Skeleton className="h-3.5 w-12 shrink-0" /> : null}
    </div>
  );
}

/** Um cartão por item (ligas, ginásios, histórico). */
export function CardListSkeleton({ rows = 5, media, gap = "space-y-2" }: { rows?: number; media?: number; gap?: string }) {
  return <div className={gap}>{times(rows).map((i) => <div key={i} className="card"><Row media={media} /></div>)}</div>;
}

/** Um cartão só, com linhas divididas (ranking, tentativas). */
export function RowsSkeleton({ rows = 4, media }: { rows?: number; media?: number }) {
  return (
    <div className="card divide-y divide-white/[0.06] py-1">
      {times(rows).map((i) => <div key={i} className="py-3"><Row media={media} /></div>)}
    </div>
  );
}

/** Formulário dentro de um cartão. */
export function FormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <div className="card space-y-5">
      {times(fields).map((i) => (
        <div key={i}>
          <Skeleton className="mb-2 h-3.5 w-28" />
          <Skeleton className="h-12 w-full rounded-2xl" />
        </div>
      ))}
      <Skeleton className="h-12 w-full rounded-full" />
    </div>
  );
}

/** Imagem grande centralizada com título e frase (ginásio, perfil). */
export function HeroSkeleton({ size }: { size: number }) {
  return (
    <div className="flex flex-col items-center">
      <span className="skeleton block rounded-full" style={{ width: size, height: size }} />
      <Skeleton className="mt-4 h-6 w-44" />
      <Skeleton className="mt-2.5 h-3.5 w-56" />
    </div>
  );
}

export function SectionTitleSkeleton() {
  return <Skeleton className="mb-3.5 mt-9 h-4 w-32" />;
}

/** Post do feed: cabeçalho, mídia 4:5 e ações, de ponta a ponta. */
export function PostSkeleton() {
  return (
    <div className="border-b border-white/[0.06] pb-4 pt-1">
      <div className="px-4 py-2.5"><Row media={38} /></div>
      <Skeleton className="aspect-[4/5] w-full rounded-none bg-surface-2" />
      <div className="flex gap-3 px-4 pt-3">
        <Skeleton className="h-7 w-12" />
        <Skeleton className="h-7 w-12" />
      </div>
    </div>
  );
}
