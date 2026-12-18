import { CATEGORY_KEYS } from "@/lib/game";
import "server-only";
import type { GroupData } from "@/lib/group-data";

export type NextStep = {
  title: string;
  body?: string;
  cta?: { href: string; label: string };
  startCompetition?: boolean;
  tone?: "default" | "accent" | "calm";
};

type Readiness = { user_id: string; display_name: string; has_gym: boolean; active_individual: number; active_battles: number };

const list = (names: string[]) =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} e ${names[names.length - 1]}`;

export function setupStep(d: GroupData, readiness: Readiness[]): NextStep {
  const base = `/g/${d.group.id}`;
  const me = readiness.find((r) => r.user_id === d.user.id);
  const freeCategories = CATEGORY_KEYS.length - d.gyms.length;

  if (!me?.has_gym) {
    return {
      title: "Primeiro passo: escolha a categoria do seu ginásio.",
      body: `${freeCategories} de ${CATEGORY_KEYS.length} categorias ainda estão livres. Quem escolhe primeiro, escolhe melhor.`,
      cta: { href: `${base}/leader`, label: "Fundar meu ginásio" },
      tone: "accent",
    };
  }
  if (!me.active_individual || !me.active_battles) {
    const missing = [!me.active_individual && "um desafio secreto", !me.active_battles && "uma batalha"].filter(Boolean) as string[];
    return {
      title: `Seu ginásio ainda precisa de ${list(missing)}.`,
      body: "Cadastre e deixe ativo — é o mínimo para a competição começar.",
      cta: { href: `${base}/leader/challenges/new?kind=${!me.active_individual ? "individual" : "battle"}`, label: !me.active_individual ? "Criar desafio secreto" : "Criar batalha" },
      tone: "accent",
    };
  }

  const pending = readiness.filter((r) => !(r.has_gym && r.active_individual && r.active_battles));
  const missingPeople = d.group.min_participants - d.members.length;
  if (missingPeople > 0) {
    return {
      title: `Seu ginásio está pronto. Agora faltam ${missingPeople} participante${missingPeople > 1 ? "s" : ""}.`,
      body: d.isOwner ? "Mande o convite para a turma." : "Peça ao criador do grupo para chamar mais gente.",
      tone: "calm",
    };
  }
  if (pending.length) {
    return {
      title: `Seu ginásio está pronto. Esperando ${list(pending.map((p) => p.display_name.split(" ")[0]))}.`,
      body: "A competição começa quando todos tiverem um desafio secreto e uma batalha ativos.",
      tone: "calm",
    };
  }
  if (d.isOwner) {
    return { title: "Está todo mundo pronto.", body: "Quando você der a largada, os ginásios abrem e o primeiro desafio do dia fica liberado.", startCompetition: true, tone: "accent" };
  }
  const owner = d.members.find((m) => m.is_owner);
  return { title: "Está todo mundo pronto.", body: `Agora é com ${owner?.profile?.display_name ?? "o criador"} dar a largada.`, tone: "calm" };
}

