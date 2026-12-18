/** Únicos avatares aceitos. A mesma lista é imposta no banco (migration more_avatars). */
export const AVATARS = [
  { id: "arqueira", label: "Arqueira com lobo" },
  { id: "mago", label: "Mago" },
  { id: "exploradora", label: "Exploradora com lampião" },
  { id: "mecanica", label: "Mecânica com chave inglesa" },
  { id: "guerreiro", label: "Guerreiro" },
  { id: "raposa", label: "Raposa" },
  { id: "lutador", label: "Lutador com cicatriz" },
  { id: "capitao", label: "Capitão de braços cruzados" },
  { id: "campea", label: "Campeã de tranças douradas" },
  { id: "treinadora", label: "Treinadora" },
] as const;

export type AvatarId = (typeof AVATARS)[number]["id"];

export const isAvatar = (v: unknown): v is AvatarId => AVATARS.some((a) => a.id === v);
export const avatarSrc = (id: AvatarId) => `/avatars/${id}.webp`;
