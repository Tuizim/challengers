"use client";

import { useState } from "react";

/** Imagem remota com esqueleto até carregar (ou falhar). O pai precisa ser `relative`. */
export function LoadingImage({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <>
      {done ? null : <span className="skeleton absolute inset-0 rounded-none" aria-hidden />}
      {/* eslint-disable-next-line @next/next/no-img-element -- URL assinada e temporária do Storage */}
      <img
        // Em cache, a imagem pode terminar antes da hidratação e o onLoad não dispara.
        ref={(el) => { if (el?.complete) setDone(true); }}
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        onLoad={() => setDone(true)}
        onError={() => setDone(true)}
        className={`relative transition-opacity duration-200 ${done ? "" : "opacity-0"} ${className}`}
      />
    </>
  );
}
