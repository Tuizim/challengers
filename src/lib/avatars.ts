/** Únicos avatares aceitos. A mesma lista é imposta no banco (migration profile_avatars). */
export const AVATARS = [
  { id: "arqueira", label: "Arqueira com lobo" },
  { id: "mago", label: "Mago" },
  { id: "exploradora", label: "Exploradora com lampião" },
  { id: "mecanica", label: "Mecânica com chave inglesa" },
  { id: "guerreiro", label: "Guerreiro" },
  { id: "raposa", label: "Raposa" },
] as const;

export type AvatarId = (typeof AVATARS)[number]["id"];

export const isAvatar = (v: unknown): v is AvatarId => AVATARS.some((a) => a.id === v);
export const avatarSrc = (id: AvatarId) => `/avatars/${id}.webp`;
