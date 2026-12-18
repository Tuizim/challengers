import { Link } from "@/components/link";
import { ChevronRight } from "lucide-react";
import { CATEGORIES } from "@/lib/game";
import { gymStateFor, type GroupData } from "@/lib/group-data";
import { Insignia } from "@/components/insignia";

const STATE_TEXT = {
  mine: { text: "Seu ginásio", cls: "text-mist" },
  earned: { text: "Conquistada", cls: "text-good" },
  pending: { text: "Em andamento", cls: "text-warn" },
  available: { text: "Desafiar", cls: "font-semibold text-gold" },
  idle: { text: "Amanhã", cls: "text-mist" },
} as const;

export function GymCard({ d, gymId, variant = "card" }: { d: GroupData; gymId: string; variant?: "card" | "row" }) {
  const gym = d.gymById.get(gymId)!;
  const state = gymStateFor(d, gymId);
  const leader = d.people.get(gym.leader_id);
  const cat = CATEGORIES[gym.category];
  const label = d.group.status === "setup" && state === "idle" ? "Abre no início" : STATE_TEXT[state].text;
  return (
    <Link
      href={`/g/${d.group.id}/gyms/${gym.id}`}
      aria-label={`${gym.name}, ${cat.label}, líder ${leader?.display_name ?? ""}: ${label}`}
      className={`flex items-center gap-3 ${variant === "card" ? "card card-hover" : "px-4 py-3 hover:bg-white/[0.02]"}`}
    >
      <Insignia category={gym.category} earned={state === "earned" || state === "mine"} size={variant === "card" ? 48 : 40} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium text-white">{gym.name}</p>
        <p className="truncate text-sm text-mist">
          <span style={{ color: cat.color }}>{cat.label}</span> · {leader?.display_name}
        </p>
      </div>
      <span className={`shrink-0 text-sm ${STATE_TEXT[state].cls}`}>{label}</span>
      <ChevronRight className="h-4 w-4 shrink-0 text-mist/60" strokeWidth={1.75} aria-hidden />
    </Link>
  );
}
