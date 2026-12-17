"use client";

import { useRef, useState } from "react";
import { X } from "lucide-react";
import type { Media } from "@/lib/feed-data";

/**
 * Carrossel de mídia de ponta a ponta (estilo rede social).
 * Toque simples amplia; toque duplo chama onDoubleTap (curtir).
 */
export function MediaGallery({ media, alt, onDoubleTap }: { media: Media[]; alt: string; onDoubleTap?: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  if (!media.length) return null;

  const onTap = () => {
    if (tapTimer.current) {
      clearTimeout(tapTimer.current);
      tapTimer.current = null;
      onDoubleTap?.();
      return;
    }
    tapTimer.current = setTimeout(() => {
      tapTimer.current = null;
      setOpen(true);
      dialog.current?.showModal();
    }, 260);
  };

  return (
    <div className="relative">
      <div
        ref={track}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
      >
        {media.map((m) => (
          <div key={m.url} className="aspect-[4/5] w-full shrink-0 snap-center bg-night">
            {m.type === "video" ? (
              <video src={m.url} controls playsInline preload="metadata" className="h-full w-full object-cover" aria-label={alt} />
            ) : (
              <button type="button" onClick={onTap} className="block h-full w-full cursor-zoom-in [-webkit-tap-highlight-color:transparent]" aria-label={`${alt}. Toque duas vezes para curtir`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- URL assinada e temporária do Storage */}
                <img src={m.url} alt={alt} loading="lazy" draggable={false} className="h-full w-full select-none object-cover" />
              </button>
            )}
          </div>
        ))}
      </div>

      {media.length > 1 ? (
        <>
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold tabular-nums text-white">
            {index + 1}/{media.length}
          </span>
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5" aria-hidden>
            {media.map((m, i) => (
              <span key={m.url} className={`h-1.5 rounded-full transition-all duration-200 ${i === index ? "w-4 bg-white" : "w-1.5 bg-white/50"}`} />
            ))}
          </div>
        </>
      ) : null}

      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-0 h-dvh max-h-none w-screen max-w-none overscroll-contain bg-black p-0 backdrop:bg-black"
      >
        {open ? (
          <div className="relative grid h-full place-items-center p-2" onClick={() => dialog.current?.close()}>
            {media[index].type === "video" ? (
              <video src={media[index].url} controls playsInline className="max-h-full max-w-full" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={media[index].url} alt={alt} className="max-h-full max-w-full object-contain" />
            )}
            <button type="button" onClick={() => dialog.current?.close()} className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white" aria-label="Fechar">
              <X className="h-5 w-5" strokeWidth={2} />
            </button>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
