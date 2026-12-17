import Link from "next/link";
import { Bell } from "lucide-react";
import { createClient, requireUser } from "@/lib/supabase/server";
import { Avatar, Brand } from "@/components/ui";

export async function AppHeader({ title, href = "/" }: { title?: string; href?: string }) {
  const user = await requireUser();
  const supabase = await createClient();
  const [{ count }, { data: profile }] = await Promise.all([
    supabase.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null),
    supabase.from("profiles").select("display_name").eq("id", user.id).single(),
  ]);
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.05] bg-ink/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-xl items-center gap-2 px-4">
        <Link href={href} className="flex min-w-0 flex-1 items-center">
          {title ? <span className="truncate font-display text-[19px] font-bold tracking-tight text-white">{title}</span> : <Brand />}
        </Link>
        <Link href="/notifications" className="relative grid h-10 w-10 place-items-center rounded-full text-fog hover:bg-surface-2" aria-label={`Notificações${count ? ` (${count} não lidas)` : ""}`}>
          <Bell className="h-5 w-5" strokeWidth={1.75} />
          {count ? <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-ember ring-2 ring-ink" /> : null}
        </Link>
        <Link href="/me" aria-label="Minha conta" className="rounded-full">
          <Avatar name={profile?.display_name ?? "?"} id={user.id} size={32} />
        </Link>
      </div>
    </header>
  );
}
