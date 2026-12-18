import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";

export const createClient = cache(async () => {
  const store = await cookies();
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll(list) {
          try {
            list.forEach(({ name, value, options }) => store.set(name, value, options));
          } catch {
            // Server Components não podem gravar cookies; o proxy renova a sessão.
          }
        },
      },
    },
  );
});

/**
 * Lê o usuário do token já assinado. getClaims confere a assinatura aqui mesmo (chave
 * assimétrica) e só vai ao Supabase se o projeto ainda usar o segredo antigo, enquanto
 * getUser vai sempre. Quem autoriza o acesso aos dados continua sendo o banco (RLS).
 */
export const getUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data ? { id: data.claims.sub, email: data.claims.email } : null;
});

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}

export const getProfile = cache(async () => {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
});

/** Usuário com nome e avatar definidos; quem não tem vai para o primeiro acesso e volta para `next`. */
export async function requireProfile(next = "/") {
  const user = await requireUser();
  const profile = await getProfile();
  if (!profile?.avatar) redirect(`/welcome?next=${encodeURIComponent(next)}`);
  return { user, profile };
}
