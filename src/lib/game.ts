import type { Database } from "@/lib/database.types";

type Enums = Database["public"]["Enums"];
export type Category = Enums["gym_category"];
export type ProofType = Enums["proof_type"];
export type ChallengeKind = Enums["challenge_kind"];
export type ChallengeStatus = Enums["challenge_status"];
export type AttemptStatus = Enums["attempt_status"];
export type GroupStatus = Enums["group_status"];
export type Tables<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];

export const CATEGORIES: Record<Category, { label: string; color: string; icon: string; examples: string }> = {
  forca: { label: "Força", color: "#ef4444", icon: "Dumbbell", examples: "Musculação, flexões, levantamento de peso" },
  velocidade: { label: "Velocidade", color: "#f59e0b", icon: "Zap", examples: "Corrida, ciclismo, agilidade" },
  resistencia: { label: "Resistência", color: "#22c55e", icon: "Mountain", examples: "Caminhadas, trilhas, atividades prolongadas" },
  precisao: { label: "Precisão", color: "#06b6d4", icon: "Crosshair", examples: "Arremessos, mira, boliche, sinuca" },
  intelecto: { label: "Intelecto", color: "#818cf8", icon: "Brain", examples: "Quiz, conhecimentos gerais, enigmas" },
  estrategia: { label: "Estratégia", color: "#a855f7", icon: "Castle", examples: "Xadrez, jogos de estratégia, planejamento" },
  agilidade: { label: "Agilidade", color: "#2dd4bf", icon: "Wind", examples: "Reflexos, coordenação e obstáculos" },
  criatividade: { label: "Criatividade", color: "#ec4899", icon: "Palette", examples: "Desenho, música, improvisação" },
  habilidade: { label: "Habilidade", color: "#3b82f6", icon: "Gamepad2", examples: "Videogames e jogos de destreza" },
  coragem: { label: "Coragem", color: "#f97316", icon: "Flame", examples: "Aventuras e experiências novas" },
};
export const insigniaName = (c: Category) => `Insígnia ${c === "intelecto" ? "do" : "da"} ${CATEGORIES[c].label}`;
export const CATEGORY_KEYS = Object.keys(CATEGORIES) as Category[];


export const PROOF_TYPES: Record<ProofType, { label: string; accept?: string; hint: string }> = {
  photo: { label: "Foto", accept: "image/*", hint: "Envie uma fotografia" },
  video: { label: "Vídeo", accept: "video/*", hint: "Envie uma gravação" },
  screenshot: { label: "Captura de tela", accept: "image/*", hint: "Envie um print ou resultado digital" },
  in_person: { label: "Validação presencial", hint: "O líder confirma pessoalmente" },
};

export const KIND_LABEL: Record<ChallengeKind, string> = { individual: "Desafio secreto", battle: "Batalha" };

export const CHALLENGE_STATUS: Record<ChallengeStatus, { label: string; tone: Tone }> = {
  draft: { label: "Rascunho", tone: "muted" },
  active: { label: "Ativo", tone: "good" },
  inactive: { label: "Inativo", tone: "warn" },
};

export type Tone = "muted" | "good" | "warn" | "bad" | "info" | "gold";
export const ATTEMPT_STATUS: Record<AttemptStatus, { label: string; tone: Tone }> = {
  in_progress: { label: "Em andamento", tone: "info" },
  awaiting_review: { label: "Aguardando avaliação", tone: "warn" },
  approved: { label: "Aprovada", tone: "good" },
  rejected: { label: "Reprovada", tone: "bad" },
  abandoned: { label: "Abandonada", tone: "muted" },
  cancelled: { label: "Cancelada", tone: "muted" },
};
export const BATTLE_RESULT: Record<string, string> = {
  win: "Vitória do desafiante",
  loss: "Derrota do desafiante",
  draw: "Empate",
  cancelled: "Cancelamento autorizado",
};

export const GROUP_STATUS: Record<GroupStatus, { label: string; tone: Tone }> = {
  setup: { label: "Configuração", tone: "warn" },
  active: { label: "Em andamento", tone: "good" },
  finished: { label: "Encerrada", tone: "gold" },
};


export const OPEN_STATUSES: AttemptStatus[] = ["in_progress", "awaiting_review"];

export function fmtDateTime(iso: string | null | undefined, tz: string) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: tz }).format(new Date(iso));
}
export function fmtRelative(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
  if (diff < 60) return "agora";
  if (diff < 3600) return rtf.format(-Math.round(diff / 60), "minute");
  if (diff < 86400) return rtf.format(-Math.round(diff / 3600), "hour");
  return rtf.format(-Math.round(diff / 86400), "day");
}
export function fmtCountdown(iso: string) {
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return "expirado";
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h` : `${h}h ${m}min`;
}
