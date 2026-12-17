import { AppHeader } from "@/components/app-header";
import { NewLeagueForm } from "@/components/new-league-form";
import { BackLink } from "@/components/ui";

export const metadata = { title: "Nova liga" };

export default function NewGroupPage() {
  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-5">
        <BackLink href="/" label="Minhas ligas" />
        <div className="mt-4">
          <NewLeagueForm />
        </div>
      </main>
    </>
  );
}
