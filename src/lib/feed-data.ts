import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/game";

export type Media = { url: string; type: "image" | "video" };

type AttemptRow = Pick<
  Tables<"attempts">,
  "id" | "gym_id" | "challenger_id" | "kind" | "status" | "started_at" | "submitted_at" | "ended_at" | "proof_note" | "battle_result"
> & { proofs: { storage_path: string; mime_type: string }[]; challenge: { name: string } | null };

export type Comment = { id: string; user_id: string; body: string; created_at: string };
export type Social = { likes: number; liked: boolean; comments: Comment[] };
/** Alvo de curtidas/comentários: uma tentativa ou um acontecimento automático. */
export type PostRef = { attempt: string } | { event: number };

// Acontecimentos que viram post automático (com curtidas e comentários).
export const MOMENT_EVENTS = ["group_created", "member_joined", "gym_created", "competition_started", "champion"] as const;
export type MomentType = (typeof MOMENT_EVENTS)[number];

export type FeedItem =
  | { kind: "proof"; at: string; attempt: AttemptRow; media: Media[]; social: Social }
  | { kind: "battle"; at: string; attempt: AttemptRow; media: Media[]; social: Social }
  | { kind: "moment"; at: string; event: Tables<"events">; type: MomentType; social: Social }
  | { kind: "events"; at: string; events: Tables<"events">[] };

// Eventos que viram linha curta. Conquistas, reprovações e resultados de batalha
// aparecem como post (a partir das tentativas), então ficam de fora daqui.
const LINE_EVENTS = ["member_left", "attempt_started", "attempt_abandoned"];
const FEED_EVENTS = [...MOMENT_EVENTS, ...LINE_EVENTS];

const PAGE = 25;

export async function loadFeed(groupId: string, userId: string, opts: { before?: string }) {
  const supabase = await createClient();

  let evq = supabase.from("events").select("*").eq("group_id", groupId).in("type", FEED_EVENTS)
    .order("created_at", { ascending: false }).limit(PAGE * 2);
  if (opts.before) evq = evq.lt("created_at", opts.before);

  // Post de comprovação entra quando é enviada; post de batalha, quando termina.
  let atq = supabase.from("attempts")
    .select("id, gym_id, challenger_id, kind, status, started_at, submitted_at, ended_at, proof_note, battle_result, proofs(storage_path, mime_type), challenge:challenges(name)")
    .eq("group_id", groupId)
    .or("and(kind.eq.individual,submitted_at.not.is.null),and(kind.eq.battle,status.in.(approved,rejected)))")
    .order("started_at", { ascending: false }).limit(PAGE);
  if (opts.before) atq = atq.lt("started_at", opts.before);

  const [{ data: events }, { data: attempts }] = await Promise.all([evq, atq]);
  const evs = events ?? [];
  const ats = (attempts ?? []) as AttemptRow[];

  // URLs assinadas para todas as mídias de uma vez.
  const paths = ats.flatMap((a) => a.proofs.map((p) => p.storage_path));
  const signed = new Map<string, string>();
  if (paths.length) {
    const { data } = await supabase.storage.from("proofs").createSignedUrls(paths, 60 * 60);
    for (const s of data ?? []) if (s.signedUrl && s.path) signed.set(s.path, s.signedUrl);
  }
  const mediaOf = (a: AttemptRow): Media[] =>
    a.proofs
      .map((p) => ({ url: signed.get(p.storage_path) ?? "", type: p.mime_type.startsWith("video/") ? ("video" as const) : ("image" as const) }))
      .filter((m) => m.url);

  // Curtidas dos posts desta página (tentativas e acontecimentos); comentários só em tentativas.
  const isMoment = (e: Tables<"events">) => (MOMENT_EVENTS as readonly string[]).includes(e.type);
  const ids = ats.map((a) => a.id);
  const evIds = evs.filter(isMoment).map((e) => e.id);
  const target = ids.length && evIds.length
    ? `attempt_id.in.(${ids.join(",")}),event_id.in.(${evIds.join(",")})`
    : ids.length ? `attempt_id.in.(${ids.join(",")})` : evIds.length ? `event_id.in.(${evIds.join(",")})` : null;
  const [{ data: likes }, { data: comments }] = target
    ? await Promise.all([
        supabase.from("post_likes").select("attempt_id, event_id, user_id").or(target),
        ids.length
          ? supabase.from("post_comments").select("id, attempt_id, user_id, body, created_at").in("attempt_id", ids).order("created_at")
          : Promise.resolve({ data: [] as { id: string; attempt_id: string; user_id: string; body: string; created_at: string }[] }),
      ])
    : [{ data: [] }, { data: [] }];
  const socialOf = (match: (x: { attempt_id: string | null; event_id: number | null }) => boolean): Social => {
    const l = (likes ?? []).filter(match);
    return {
      likes: l.length,
      liked: l.some((x) => x.user_id === userId),
      comments: (comments ?? []).filter((c) => match({ attempt_id: c.attempt_id, event_id: null })).map(({ id, user_id, body, created_at }) => ({ id, user_id, body, created_at })),
    };
  };

  const posts: FeedItem[] = ats.map((a) =>
    a.kind === "battle"
      ? { kind: "battle", at: a.ended_at ?? a.started_at, attempt: a, media: mediaOf(a), social: socialOf((x) => x.attempt_id === a.id) }
      : { kind: "proof", at: a.submitted_at ?? a.started_at, attempt: a, media: mediaOf(a), social: socialOf((x) => x.attempt_id === a.id) },
  );
  // "Fulano sorteou um desafio" some quando o post daquela tentativa já está no feed.
  const t = (x: string) => Date.parse(x);
  const covered = (e: Tables<"events">) => {
    if (e.type !== "attempt_started") return false;
    const gymId = ((e.data ?? {}) as Record<string, string>).gym_id;
    return ats.some((a) => a.challenger_id === e.actor_id && a.gym_id === gymId && Math.abs(t(a.started_at) - t(e.created_at)) < 2000);
  };
  const singles: FeedItem[] = evs.filter((e) => !covered(e)).map((e) =>
    isMoment(e)
      ? { kind: "moment", at: e.created_at, event: e, type: e.type as MomentType, social: socialOf((x) => x.event_id === e.id) }
      : { kind: "events", at: e.created_at, events: [e] },
  );

  // Paginação por tempo: só é seguro mostrar até o item mais antigo da fonte que bateu o limite.
  const cutoffs = [
    evs.length === PAGE * 2 ? evs[evs.length - 1].created_at : null,
    ats.length === PAGE ? ats[ats.length - 1].started_at : null,
  ].filter(Boolean) as string[];
  const cutoff = cutoffs.sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1) ?? null;

  const merged = [...posts, ...singles]
    .filter((i) => !cutoff || t(i.at) >= t(cutoff))
    .sort((a, b) => t(b.at) - t(a.at));

  // Linhas curtas consecutivas viram um bloco só.
  const items: FeedItem[] = [];
  for (const i of merged) {
    const last = items.at(-1);
    if (i.kind === "events" && last?.kind === "events") last.events.push(...i.events);
    else items.push(i.kind === "events" ? { ...i, events: [...i.events] } : i);
  }
  return { items, nextBefore: cutoff };
}
