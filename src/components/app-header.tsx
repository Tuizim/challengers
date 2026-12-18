import { Suspense, type ReactNode } from "react";
import { Bell } from "lucide-react";
import { Link } from "@/components/link";
import { Skeleton } from "@/components/skeleton";
import { createClient, getProfile } from "@/lib/supabase/server";
import { Avatar, Brand } from "@/components/ui";

/** A barra aparece na hora; sino e avatar chegam depois, sem segurar a tela. */
export function AppHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.05] bg-ink/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-xl items-center gap-2 px-4">
        <div className="flex min-w-0 flex-1 items-center">
          {children ?? <Link href="/"><Brand /></Link>}
        </div>
        <Suspense fallback={<ActionsFallback />}>
          <HeaderActions />
        </Suspense>
      </div>
    </header>
  );
}

function ActionsFallback() {
  return (
    <div className="flex items-center gap-2" aria-hidden>
      <span className="grid h-10 w-10 place-items-center text-mist"><Bell className="h-5 w-5" strokeWidth={1.75} /></span>
      <Skeleton className="h-8 w-8 rounded-full" />
    </div>
  );
}

async function HeaderActions() {
  const supabase = await createClient();
  const [profile, { count }] = await Promise.all([
    getProfile(),
    supabase.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null),
  ]);
  // Sem perfil completo, quem redireciona é a página: só ela sabe para onde voltar depois.
  if (!profile) return null;
  return (
    <>
      <Link href="/notifications" className="relative grid h-10 w-10 place-items-center rounded-full text-fog hover:bg-surface-2" aria-label={`Notificações${count ? ` (${count} não lidas)` : ""}`}>
        <Bell className="h-5 w-5" strokeWidth={1.75} />
        {count ? <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-ember ring-2 ring-ink" /> : null}
      </Link>
      <Link href="/me" aria-label="Minha conta" className="rounded-full">
        <Avatar name={profile.display_name} avatar={profile.avatar} id={profile.id} size={32} />
      </Link>
    </>
  );
}
