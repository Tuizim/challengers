import Link from "next/link";
import { markAllRead } from "@/app/actions";
import { AppHeader } from "@/components/app-header";
import { Empty, PageHeader } from "@/components/ui";
import { fmtRelative } from "@/lib/game";
import { createClient, requireProfile } from "@/lib/supabase/server";

export const metadata = { title: "Notificações" };

export default async function NotificationsPage() {
  await requireProfile("/notifications");
  const supabase = await createClient();
  const { data } = await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(100);
  const unread = (data ?? []).some((n) => !n.read_at);
  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-5">
        <PageHeader
          title="Notificações"
          back="/"
          action={unread ? (
            <form action={markAllRead}>
              <button className="btn-ghost text-sm">Marcar como lidas</button>
            </form>
          ) : null}
        />
        {!data?.length ? (
          <Empty title="Tudo em dia">Quando alguém te desafiar ou avaliar uma tentativa sua, você fica sabendo aqui.</Empty>
        ) : (
          <ul className="divide-y divide-white/[0.06]">
            {data.map((n) => (
              <li key={n.id}>
                <Link
                  href={n.link ?? "/"}
                  className="flex items-start gap-3 px-1 py-3.5"
                >
                  <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${n.read_at ? "bg-transparent" : "bg-ember"}`} aria-label={n.read_at ? undefined : "não lida"} />
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[15px] ${n.read_at ? "text-fog" : "font-semibold text-white"}`}>{n.title}</span>
                    {n.body ? <span className="block text-sm text-fog">{n.body}</span> : null}
                    <span className="block text-xs text-mist">{fmtRelative(n.created_at)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
