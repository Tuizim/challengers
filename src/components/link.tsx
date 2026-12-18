"use client";

import NextLink, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";

/**
 * Link do app. Enquanto a próxima tela não chega, deixa uma marca invisível que o
 * globals.css usa para esmaecer o link tocado e mostrar a barra de progresso no topo.
 */
export function Link({ children, ...props }: ComponentProps<typeof NextLink>) {
  return (
    <NextLink {...props}>
      {children}
      <PendingMark />
    </NextLink>
  );
}

function PendingMark() {
  const { pending } = useLinkStatus();
  return pending ? <span data-link-pending hidden /> : null;
}
