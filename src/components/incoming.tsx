import { Link } from "@/components/link";
import { ArrowRight, Swords } from "lucide-react";
import { Avatar } from "@/components/ui";
import { fmtRelative } from "@/lib/game";

type Person = { id: string; name: string; avatar: string | null | undefined };

/** Alguém desafiou o seu ginásio para uma batalha: confronto em destaque. */
export function IncomingBattle({
  href,
  challenger,
  me,
  battleName,
  victory,
  startedAt,
  hasEvidence,
}: {
  href: string;
  challenger: Person;
  me: Person;
  battleName: string;
  victory?: string | null;
  startedAt: string;
  hasEvidence?: boolean;
}) {
  const first = challenger.name.split(" ")[0];
  return (
    <section className="animate-badge-pop overflow-hidden rounded-2xl bg-surface shadow-[0_0_0_1.5px_var(--color-ember)]" aria-label={`${challenger.name} desafiou você para uma batalha`}>
      <div className="flex items-center gap-2 bg-ember/12 px-4 py-2.5 text-sm font-semibold text-ember">
        <Swords className="h-4 w-4" strokeWidth={2.25} aria-hidden />
        <span className="flex-1">Desafio de batalha</span>
        <span className="text-xs font-medium text-ember/80">{fmtRelative(startedAt)}</span>
      </div>

      <div className="flex items-center justify-center gap-5 px-4 pb-2 pt-5">
        <Fighter person={challenger} label={first} />
        <span className="h-display text-3xl font-bold text-ember" aria-hidden>VS</span>
        <Fighter person={me} label="Você" />
      </div>

      <div className="px-5 pb-5 text-center">
        <p className="mt-2 text-lg font-semibold text-white text-balance">“{battleName}”</p>
        {victory ? <p className="mt-0.5 text-sm text-mist">{victory}</p> : null}
        <p className="mt-3 text-[15px] text-fog">
          {hasEvidence ? `${first} já mandou as evidências.` : `Combine o dia com ${first}.`} Depois da disputa, registre quem venceu.
        </p>
        <Link href={href} className="btn mt-4 w-full bg-ember ps-5 pe-4 text-ink hover:bg-[#f58a62]">
          Registrar resultado <ArrowRight className="h-4 w-4" strokeWidth={2} />
        </Link>
      </div>
    </section>
  );
}

function Fighter({ person, label }: { person: Person; label: string }) {
  return (
    <div className="flex w-20 flex-col items-center gap-2">
      <Avatar avatar={person.avatar} name={person.name} id={person.id} size={60} />
      <span className="max-w-full truncate text-sm font-medium text-white">{label}</span>
    </div>
  );
}

/** Comprovação de desafio secreto aguardando a sua decisão. */
export function IncomingProof({ href, challenger, challengeName, submittedAt }: { href: string; challenger: Person; challengeName: string; submittedAt: string }) {
  return (
    <Link href={href} className="card-accent animate-float-up flex items-center gap-3">
      <Avatar avatar={challenger.avatar} name={challenger.name} id={challenger.id} size={44} />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-white">{challenger.name.split(" ")[0]} mandou a comprovação</span>
        <span className="block truncate text-sm text-mist">“{challengeName}” · {fmtRelative(submittedAt)}</span>
      </span>
      <span className="btn-primary btn-sm shrink-0">Avaliar</span>
    </Link>
  );
}
