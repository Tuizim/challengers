import Link from "next/link";
import { redirect } from "next/navigation";
import { joinGroup } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AppHeader } from "@/components/app-header";
import { Empty } from "@/components/ui";
import { createClient, requireProfile } from "@/lib/supabase/server";

export const metadata = { title: "Convite" };

export default async function JoinPage({ params }: PageProps<"/join/[code]">) {
  const { code } = await params;
  await requireProfile(`/join/${encodeURIComponent(code)}`);
  const supabase = await createClient();
  const { data } = await supabase.rpc("group_by_invite", { p_code: code });
  const g = data?.[0];
  if (g?.already_member) redirect(`/g/${g.id}`);

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-8">
        {!g ? (
          <Empty title="Convite indisponível">
            O convite pode ter sido revogado, ou a competição já começou (aí não é possível entrar). Peça um novo link ao criador do grupo. <Link href="/" className="text-gold">Voltar ao início</Link>
          </Empty>
        ) : (
          <div className="card-accent text-center">
            <p className="mt-3 text-sm text-mist">Você foi chamado para</p>
            <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-white">{g.name}</h1>
            {g.description ? <p className="mt-2 text-sm text-fog">{g.description}</p> : null}
            <p className="mt-2 text-sm text-mist">{g.member_count === 1 ? "1 pessoa já está lá" : `${g.member_count} pessoas já estão lá`}</p>
            {g.status !== "setup" ? (
              <p className="mt-4 rounded-xl bg-warn/10 px-3 py-2.5 text-sm text-warn">A competição já começou, então não dá para entrar agora.</p>
            ) : (
              <ActionForm action={joinGroup} className="mt-5">
                <input type="hidden" name="code" value={code} />
                <SubmitButton pendingText="Entrando…">Entrar no grupo</SubmitButton>
              </ActionForm>
            )}
          </div>
        )}
      </main>
    </>
  );
}
