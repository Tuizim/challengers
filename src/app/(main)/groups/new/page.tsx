import { NewLeagueForm } from "@/components/new-league-form";
import { BackLink } from "@/components/ui";
import { requireProfile } from "@/lib/supabase/server";

export const metadata = { title: "Nova liga" };

export default async function NewGroupPage() {
  await requireProfile("/groups/new");
  return (
    <>
      <BackLink href="/" label="Minhas ligas" />
      <div className="mt-4">
        <NewLeagueForm />
      </div>
    </>
  );
}
