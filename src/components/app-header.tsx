import Link from "next/link";
import type { ReactNode } from "react";
import { Bell } from "lucide-react";
import { createClient, requireProfile } from "@/lib/supabase/server";
import { Avatar, Brand } from "@/components/ui";

export async function AppHeader({ children }: { children?: ReactNode }) {
  const { user, profile } = await requireProfile();
  const supabase = await createClient();
  const { count } = await supabase.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null);
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.05] bg-ink/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-xl items-center gap-2 px-4">
        <div className="flex min-w-0 flex-1 items-center">
          {children ?? <Link href="/"><Brand /></Link>}
        </div>
        <Link href="/notifications" className="relative grid h-10 w-10 place-items-center rounded-full text-fog hover:bg-surface-2" aria-label={`Notificações${count ? ` (${count} não lidas)` : ""}`}>
          <Bell className="h-5 w-5" strokeWidth={1.75} />
          {count ? <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-ember ring-2 ring-ink" /> : null}
        </Link>
        <Link href="/me" aria-label="Minha conta" className="rounded-full">
          <Avatar name={profile.display_name} avatar={profile.avatar} id={user.id} size={32} />
        </Link>
      </div>
    </header>
  );
}
