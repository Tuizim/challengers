import type { Database } from "@/lib/database.types";

type Enums = Database["public"]["Enums"];
export type Category = Enums["gym_category"];
export type ProofType = Enums["proof_type"];
export type ChallengeKind = Enums["challenge_kind"];
export type ChallengeStatus = Enums["challenge_status"];
export type AttemptStatus = Enums["attempt_status"];
export type GroupStatus = Enums["group_status"];
export type Tables<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];

export const CATEGORIES: Record<Category, { label: string; color: string; icon: string; examples: string; masc?: true }> = {
  forca: { label: "Força", color: "#ef4444", icon: "Dumbbell", examples: "Musculação, flexões, levantamento de peso" },
  velocidade: { label: "Velocidade", color: "#f59e0b", icon: "Zap", examples: "Corrida, ciclismo, agilidade" },
  resistencia: { label: "Resistência", color: "#22c55e", icon: "Mountain", examples: "Caminhadas, trilhas, atividades prolongadas" },
  precisao: { label: "Precisão", color: "#06b6d4", icon: "Crosshair", examples: "Arremessos, mira, boliche, sinuca" },
  intelecto: { label: "Intelecto", color: "#818cf8", icon: "Brain", examples: "Quiz, conhecimentos gerais, enigmas", masc: true },
  estrategia: { label: "Estratégia", color: "#a855f7", icon: "Castle", examples: "Xadrez, jogos de estratégia, planejamento" },
  agilidade: { label: "Agilidade", color: "#2dd4bf", icon: "Wind", examples: "Reflexos, coordenação e obstáculos" },
  criatividade: { label: "Criatividade", color: "#ec4899", icon: "Palette", examples: "Desenho, escrita, improvisação" },
  habilidade: { label: "Habilidade", color: "#3b82f6", icon: "Gamepad2", examples: "Videogames e jogos de destreza" },
  coragem: { label: "Coragem", color: "#f97316", icon: "Flame", examples: "Aventuras e experiências novas" },
  culinaria: { label: "Culinária", color: "#fb7185", icon: "ChefHat", examples: "Receitas, confeitaria, prova às cegas" },
  musica: { label: "Música", color: "#c084fc", icon: "Music", examples: "Cantar, tocar, adivinhar a música" },
  danca: { label: "Dança", color: "#f472b6", icon: "Footprints", examples: "Coreografias, passinhos, ritmo" },
  teatro: { label: "Teatro", color: "#e879f9", icon: "Drama", examples: "Imitações, mímica, dublagem", masc: true },
  humor: { label: "Humor", color: "#facc15", icon: "Laugh", examples: "Piadas, memes, não pode rir", masc: true },
  fotografia: { label: "Fotografia", color: "#94a3b8", icon: "Camera", examples: "Foto temática, enquadramento, edição" },
  estilo: { label: "Estilo", color: "#d946ef", icon: "Shirt", examples: "Looks, fantasias, customização", masc: true },
  leitura: { label: "Leitura", color: "#d6a36a", icon: "BookOpen", examples: "Livros, resenhas, poesia" },
  memoria: { label: "Memória", color: "#60a5fa", icon: "Puzzle", examples: "Jogo da memória, sequências, quebra-cabeças" },
  disciplina: { label: "Disciplina", color: "#a3e635", icon: "CalendarCheck", examples: "Hábitos, rotina, dias seguidos sem falhar" },
  equilibrio: { label: "Equilíbrio", color: "#5eead4", icon: "Scale", examples: "Ioga, slackline, parada de mão", masc: true },
  futebol: { label: "Futebol", color: "#4ade80", icon: "Goal", examples: "Embaixadinhas, pênaltis, dribles", masc: true },
  natacao: { label: "Natação", color: "#38bdf8", icon: "Waves", examples: "Piscina, fôlego, travessias" },
  natureza: { label: "Natureza", color: "#84cc16", icon: "Leaf", examples: "Plantas, animais, acampamento" },
  sorte: { label: "Sorte", color: "#34d399", icon: "Clover", examples: "Dados, cartas, cara ou coroa" },
};
export const insigniaName = (c: Category) => `Insígnia ${CATEGORIES[c].masc ? "do" : "da"} ${CATEGORIES[c].label}`;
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
