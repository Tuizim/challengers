"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { Heart, MessageCircle } from "lucide-react";
import { addComment, deleteComment, toggleLike } from "@/app/actions";
import { MediaGallery } from "@/components/media-gallery";
import { Avatar } from "@/components/ui";
import type { Comment, Media, PostRef } from "@/lib/feed-data";

type People = Record<string, string>;

function ago(iso: string) {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "agora";
  if (s < 3600) return `${Math.floor(s / 60)} min`;
  if (s < 86400) return `${Math.floor(s / 3600)} h`;
  return `${Math.floor(s / 86400)} d`;
}

/**
 * Parte interativa de um post: mídia (toque duplo curte), ações, legenda e comentários.
 * Cabeçalho e "palco" (ex.: VS da batalha) chegam prontos do servidor.
 */
export function SocialPost({
  target,
  me,
  people,
  author,
  media = [],
  artwork,
  stage,
  caption,
  status,
  likes,
  liked,
  comments: initialComments,
}: {
  target: PostRef;
  me: { id: string; name: string; avatar?: string | null };
  people: People;
  author: { id: string; name: string };
  media?: Media[];
  /** Arte gerada (post automático): ocupa a largura toda como uma foto; toque duplo curte. */
  artwork?: ReactNode;
  stage?: ReactNode;
  caption?: string | null;
  status?: ReactNode;
  likes: number;
  liked: boolean;
  comments: Comment[];
}) {
  const [like, setLike] = useState({ on: liked, n: likes });
  const [burst, setBurst] = useState(0);
  const [comments, setComments] = useState(initialComments);
  const [showAll, setShowAll] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const tapAt = useRef(0);
  const commentable = "attempt" in target;

  const setLiked = (on: boolean) => {
    if (on === like.on) return;
    const prev = like;
    setLike({ on, n: like.n + (on ? 1 : -1) });
    start(async () => {
      const r = await toggleLike(target);
      if (r.error || r.liked !== on) setLike(prev);
    });
  };
  const doubleTap = () => {
    setBurst((b) => b + 1);
    setLiked(true);
  };

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    const temp: Comment = { id: `tmp-${Date.now()}`, user_id: me.id, body, created_at: new Date().toISOString() };
    setComments((c) => [...c, temp]);
    setDraft("");
    setError(null);
    setShowAll(true);
    start(async () => {
      const r = await addComment((target as { attempt: string }).attempt, body);
      if (r.error || !r.id) {
        setComments((c) => c.filter((x) => x.id !== temp.id));
        setDraft(body);
        setError(r.error ?? "Não deu para comentar agora.");
      } else {
        setComments((c) => c.map((x) => (x.id === temp.id ? { ...x, id: r.id! } : x)));
      }
    });
  };

  const remove = (id: string) => {
    const before = comments;
    setComments((c) => c.filter((x) => x.id !== id));
    start(async () => {
      const r = await deleteComment(id);
      if (r.error) setComments(before);
    });
  };

  const visible = showAll ? comments : comments.slice(-2);
  const hidden = comments.length - visible.length;
  const name = (id: string) => (id === me.id ? me.name : (people[id] ?? "Alguém"));

  return (
    <>
      {media.length ? (
        <div className="relative">
          <MediaGallery media={media} alt={`Comprovação de ${author.name}`} onDoubleTap={doubleTap} />
          {burst ? (
            <Heart
              key={burst}
              className="animate-heart-pop pointer-events-none absolute left-1/2 top-1/2 -ml-12 -mt-12 h-24 w-24 fill-white text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)]"
              aria-hidden
            />
          ) : null}
        </div>
      ) : null}
      {artwork ? (
        <div
          className="relative select-none [-webkit-tap-highlight-color:transparent]"
          onClick={() => {
            const now = Date.now();
            if (now - tapAt.current < 300) {
              tapAt.current = 0;
              doubleTap();
            } else tapAt.current = now;
          }}
        >
          {artwork}
          {burst ? (
            <Heart
              key={burst}
              className="animate-heart-pop pointer-events-none absolute left-1/2 top-1/2 -ml-12 -mt-12 h-24 w-24 fill-white text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)]"
              aria-hidden
            />
          ) : null}
        </div>
      ) : null}
      {stage}

      <div className="flex items-center gap-1 px-2.5 pt-1.5">
        <button
          type="button"
          onClick={() => setLiked(!like.on)}
          aria-pressed={like.on}
          aria-label={like.on ? "Descurtir" : "Curtir"}
          className="flex min-h-11 items-center gap-1.5 rounded-full px-2 [-webkit-tap-highlight-color:transparent]"
        >
          <Heart
            key={String(like.on)}
            className={`h-[26px] w-[26px] ${like.on ? "animate-like-bump fill-ember text-ember" : "text-fog"}`}
            strokeWidth={like.on ? 2 : 1.75}
          />
          <span className="min-w-3 text-[15px] font-semibold tabular-nums text-white">{like.n || ""}</span>
        </button>
        {commentable ? <button
          type="button"
          onClick={() => input.current?.focus()}
          aria-label="Comentar"
          className="flex min-h-11 items-center gap-1.5 rounded-full px-2 [-webkit-tap-highlight-color:transparent]"
        >
          <MessageCircle className="h-[25px] w-[25px] -scale-x-100 text-fog" strokeWidth={1.75} />
          <span className="min-w-3 text-[15px] font-semibold tabular-nums text-white">{comments.length || ""}</span>
        </button> : null}
        <div className="ml-auto pr-1.5">{status}</div>
      </div>

      {caption ? (
        <p className="whitespace-pre-line px-4 text-[15px] leading-relaxed text-fog text-pretty">
          <span className="font-semibold text-white">{author.name}</span> {caption}
        </p>
      ) : null}

      {commentable ? (
      <>
      {hidden > 0 ? (
        <button type="button" onClick={() => setShowAll(true)} className="mt-1 px-4 text-[15px] text-mist">
          Ver {hidden === 1 ? "1 comentário" : `todos os ${comments.length} comentários`}
        </button>
      ) : null}
      {visible.length ? (
        <ul className="mt-1 space-y-1 px-4">
          {visible.map((c) => (
            <li key={c.id} className="group flex items-baseline gap-2 text-[15px] leading-snug">
              <p className="min-w-0 flex-1 text-fog">
                <span className="font-semibold text-white">{name(c.user_id)}</span> {c.body}
              </p>
              <span className="shrink-0 text-xs text-mist" suppressHydrationWarning>{ago(c.created_at)}</span>
              {c.user_id === me.id && !c.id.startsWith("tmp-") ? (
                <button type="button" onClick={() => remove(c.id)} className="shrink-0 text-xs text-mist hover:text-bad">apagar</button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      <form onSubmit={send} className="mt-2 flex items-center gap-2.5 px-4">
        <Avatar avatar={me.avatar} name={me.name} id={me.id} size={28} />
        <input
          ref={input}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={500}
          placeholder="Adicione um comentário…"
          aria-label={`Comentar no post de ${author.name}`}
          className="min-h-10 min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-mist/70"
        />
        {draft.trim() ? <button type="submit" className="text-[15px] font-semibold text-gold">Publicar</button> : null}
      </form>
      {error ? <p className="px-4 pt-1 text-sm text-bad">{error}</p> : null}
      </>
      ) : null}
    </>
  );
}
