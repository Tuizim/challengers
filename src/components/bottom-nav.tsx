"use client";

import { Link } from "@/components/link";
import { usePathname } from "next/navigation";
import { House, Map, Shield, Trophy, UserRound } from "lucide-react";

/** Sem `userId` (ainda carregando) a aba Perfil fica visível, mas inerte. */
export function BottomNav({ groupId, userId, pending = 0 }: { groupId: string; userId?: string; pending?: number }) {
  const path = usePathname();
  const base = `/g/${groupId}`;
  const items = [
    { href: base, label: "Feed", icon: House, exact: true },
    { href: `${base}/gyms`, label: "Ginásios", icon: Map },
    { href: `${base}/ranking`, label: "Ranking", icon: Trophy },
    { href: `${base}/leader`, label: "Meu ginásio", icon: Shield, badge: pending },
    { href: userId ? `${base}/players/${userId}` : null, label: "Perfil", icon: UserRound },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.05] bg-ink/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md" aria-label="Navegação do grupo">
      <ul className="mx-auto grid h-16 max-w-xl grid-cols-5">
        {items.map(({ href, label, icon: Icon, exact, badge }) => {
          const active = !!href && (exact ? path === href : path.startsWith(href));
          const cls = `relative flex h-full flex-col items-center justify-center gap-0.5 whitespace-nowrap text-[11px] font-semibold transition-colors ${active ? "text-white" : "text-mist hover:text-fog"}`;
          const content = (
            <>
              <span className={`grid h-8 w-14 place-items-center rounded-full transition-colors ${active ? "bg-gold/15 text-gold" : ""}`}>
                <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
              </span>
              {label}
              {badge ? (
                <span className="absolute left-1/2 top-1.5 ml-3 grid h-4 min-w-4 place-items-center rounded-full bg-ember px-1 text-[10px] font-bold text-white">{badge}</span>
              ) : null}
            </>
          );
          return (
            <li key={label}>
              {href ? <Link href={href} aria-current={active ? "page" : undefined} className={cls}>{content}</Link> : <span className={cls}>{content}</span>}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
