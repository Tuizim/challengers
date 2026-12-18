import { CATEGORIES, fmtRelative, insigniaName, type Category, type Tables } from "@/lib/game";
import type { GroupData } from "@/lib/group-data";
import { Avatar } from "@/components/ui";

type Ev = Tables<"events">;

export function Feed({ d, events }: { d: GroupData; events: Ev[] }) {
  if (!events.length) return <p className="text-sm text-mist">Nada aconteceu ainda. Seja o primeiro a mexer no tabuleiro.</p>;
  return (
    <ul className="space-y-3.5">
      {events.map((e) => {
        const data = (e.data ?? {}) as Record<string, string>;
        const whoId = data.user_id ?? e.actor_id ?? "";
        const who = d.people.get(whoId);
        const highlight = e.type === "badge_earned" || e.type === "champion";
        return (
          <li key={e.id} className="flex gap-3">
            {who ? <Avatar avatar={who.avatar} name={who.display_name} id={whoId} size={28} /> : <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-mist/50 mx-[11px]" aria-hidden />}
            <div className="min-w-0">
              <p className={`text-sm leading-snug ${highlight ? "text-white" : "text-fog"}`}>{describe(d, e, whoId === d.user.id)}</p>
              <p className="text-xs text-mist">{fmtRelative(e.created_at)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function describe(d: GroupData, e: Ev, isMe: boolean): string {
  const data = (e.data ?? {}) as Record<string, string>;
  const who = isMe ? "Você" : (d.people.get(data.user_id ?? e.actor_id ?? "")?.display_name ?? "Alguém");
  const gymName = (data.gym_id && d.gymById.get(data.gym_id)?.name) || "um ginásio";
  switch (e.type) {
    case "group_created": return `${who} criou o grupo.`;
    case "member_joined": return `${who} entrou no grupo.`;
    case "member_left": return "Um participante saiu do grupo.";
    case "gym_created": return `${who} abriu ${data.name}, um ginásio de ${CATEGORIES[data.category as Category]?.label}.`;
    case "competition_started": return "A competição começou. Os ginásios estão abertos.";
    case "attempt_started":
      return data.kind === "battle"
        ? `${who} chamou o líder de ${gymName} para uma batalha.`
        : `${who} sorteou um desafio secreto em ${gymName}.`;
    case "attempt_abandoned": return `${who} desistiu de um desafio em ${gymName}.`;
    case "attempt_failed": return data.result === "draw" ? `${who} empatou em ${gymName}.` : `${who} não passou por ${gymName} desta vez.`;
    case "badge_earned": return `${who} conquistou a ${insigniaName(data.category as Category)}.`;
    case "champion": return `${who} juntou todas as insígnias e é campeão.`;
    default: return e.type;
  }
}
