import { Link } from "@/components/link";
import { Crown, Swords, Users } from "lucide-react";
import { describe } from "@/components/feed";
import { Insignia } from "@/components/insignia";
import { SocialPost } from "@/components/social-post";
import { Avatar } from "@/components/ui";
import { CATEGORIES, fmtRelative, insigniaName } from "@/lib/game";
import type { FeedItem } from "@/lib/feed-data";
import type { GroupData } from "@/lib/group-data";

type Post = Extract<FeedItem, { kind: "proof" | "battle" }>;

export function FeedPosts({ d, items }: { d: GroupData; items: FeedItem[] }) {
  const people = Object.fromEntries([...d.people].map(([id, p]) => [id, p.display_name]));
  const me = { id: d.user.id, name: d.people.get(d.user.id)?.display_name ?? "Você", avatar: d.people.get(d.user.id)?.avatar };
  return (
    <div className="-mx-4 first:-mt-3">
      {items.map((item) => {
        switch (item.kind) {
          case "proof":
          case "battle":
            return <PostCard key={item.attempt.id} d={d} item={item} people={people} me={me} />;
          case "moment":
            return <MomentPost key={`m-${item.event.id}`} d={d} item={item} people={people} me={me} />;
          case "events":
            return <EventLines key={`e-${item.events[0].id}`} d={d} events={item.events} />;
        }
      })}
    </div>
  );
}

const nameOf = (d: GroupData, id: string) => (id === d.user.id ? "Você" : (d.people.get(id)?.display_name ?? "Alguém"));
const first = (d: GroupData, id: string) => nameOf(d, id).split(" ")[0];

function PostCard({ d, item, people, me }: { d: GroupData; item: Post; people: Record<string, string>; me: { id: string; name: string; avatar?: string | null } }) {
  const a = item.attempt;
  const gym = d.gymById.get(a.gym_id);
  if (!gym) return null;
  const cat = CATEGORIES[gym.category];
  const author = { id: a.challenger_id, name: d.people.get(a.challenger_id)?.display_name ?? "Alguém" };
  const href = `/g/${d.group.id}/attempts/${a.id}`;
  const isLeader = gym.leader_id === d.user.id;
  const won = a.kind === "battle" ? a.battle_result === "win" : a.status === "approved";

  const status =
    won ? (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/12 py-1 pe-3 ps-1 text-[13px] font-semibold text-gold">
        <Insignia category={gym.category} size={22} title={insigniaName(gym.category)} /> Conquistou
      </span>
    ) : a.status === "awaiting_review" ? (
      isLeader ? (
        <Link href={href} className="btn-primary btn-sm">Avaliar</Link>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1 text-[13px] font-medium text-fog">
          <span className="h-1.5 w-1.5 rounded-full bg-warn motion-safe:animate-pulse" aria-hidden /> Em avaliação
        </span>
      )
    ) : (
      <span className="rounded-full bg-surface-2 px-3 py-1 text-[13px] font-medium text-mist">
        {a.kind === "battle" ? (a.battle_result === "draw" ? "Empate" : a.battle_result === "loss" ? `${first(d, gym.leader_id)} defendeu` : "Não aconteceu") : "Não passou"}
      </span>
    );

  return (
    <article className="border-b border-white/[0.06] pb-4 pt-1">
      <header className="flex items-center gap-3 px-4 py-2.5">
        <Link href={`/g/${d.group.id}/players/${author.id}`} className={`flex shrink-0 rounded-full p-[2px] ${won ? "bg-gradient-to-tr from-gold to-ember" : ""}`} aria-label={`Perfil de ${author.name}`}>
          <span className="block rounded-full bg-ink p-[2px]">
            <Avatar avatar={d.people.get(author.id)?.avatar} name={author.name} id={author.id} size={34} />
          </span>
        </Link>
        <div className="min-w-0 flex-1 leading-tight">
          <Link href={`/g/${d.group.id}/players/${author.id}`} className="block truncate text-[15px] font-semibold text-white">{nameOf(d, author.id)}</Link>
          <Link href={`/g/${d.group.id}/gyms/${gym.id}`} className="mt-0.5 block truncate text-[13px] text-mist">
            <span style={{ color: cat.color }}>●</span> {a.kind === "battle" ? `Batalha em ${gym.name}` : gym.name}
          </Link>
        </div>
        <Link href={href} className="shrink-0 text-[13px] text-mist">{fmtRelative(item.at)}</Link>
      </header>

      <SocialPost
        target={{ attempt: a.id }}
        me={me}
        people={people}
        author={author}
        media={item.media}
        stage={a.kind === "battle" ? <BattleStage d={d} item={item} /> : !item.media.length ? <TextStage d={d} item={item} /> : null}
        caption={a.kind === "individual" && !item.media.length ? null : a.proof_note}
        status={status}
        likes={item.social.likes}
        liked={item.social.liked}
        comments={item.social.comments}
      />
    </article>
  );
}

/** Post sem foto: a própria legenda vira o conteúdo, em destaque. */
function TextStage({ d, item }: { d: GroupData; item: Post }) {
  const gym = d.gymById.get(item.attempt.gym_id)!;
  return (
    <div className="mx-4 rounded-[var(--radius-card)] px-5 py-8 text-center" style={{ background: `color-mix(in oklab, ${CATEGORIES[gym.category].color} 16%, var(--color-surface))` }}>
      <p className="font-display text-[22px] font-semibold leading-snug tracking-tight text-white text-balance">
        {item.attempt.proof_note ?? "Comprovação presencial"}
      </p>
    </div>
  );
}

/** Palco da batalha: desafiante × líder, vencedor em destaque. */
function BattleStage({ d, item }: { d: GroupData; item: Post }) {
  const a = item.attempt;
  const gym = d.gymById.get(a.gym_id)!;
  const challengerWon = a.battle_result === "win";
  const leaderWon = a.battle_result === "loss";
  return (
    <div className={`${item.media.length ? "mt-3" : ""} mx-4 rounded-[var(--radius-card)] bg-surface px-4 py-6`}>
      <div className="flex items-start justify-center gap-3">
        <Fighter d={d} id={a.challenger_id} won={challengerWon} />
        <span className="mt-5 font-display text-2xl font-extrabold text-ember" aria-label="contra">VS</span>
        <Fighter d={d} id={gym.leader_id} won={leaderWon} />
      </div>
      {a.challenge?.name ? <p className="mt-4 text-center font-display text-lg font-semibold tracking-tight text-white">“{a.challenge.name}”</p> : null}
    </div>
  );
}

function Fighter({ d, id, won }: { d: GroupData; id: string; won: boolean }) {
  return (
    <div className={`flex w-24 flex-col items-center gap-1.5 ${won ? "" : "opacity-60"}`}>
      <span className={`rounded-full p-[3px] ${won ? "bg-gradient-to-tr from-gold to-ember" : "bg-line"}`}>
        <span className="block rounded-full bg-surface p-[2px]">
          <Avatar avatar={d.people.get(id)?.avatar} name={d.people.get(id)?.display_name ?? "?"} id={id} size={56} />
        </span>
      </span>
      <span className={`max-w-full truncate text-[15px] ${won ? "font-semibold text-white" : "text-fog"}`}>{first(d, id)}</span>
      <span className={`text-xs font-semibold ${won ? "text-gold" : "text-transparent"}`} aria-hidden={!won}>venceu</span>
    </div>
  );
}

type Moment = Extract<FeedItem, { kind: "moment" }>;

/** Acontecimento automático (entrou, abriu ginásio, começou...) publicado como post. */
function MomentPost({ d, item, people, me }: { d: GroupData; item: Moment; people: Record<string, string>; me: { id: string; name: string; avatar?: string | null } }) {
  const e = item.event;
  const data = (e.data ?? {}) as Record<string, string>;
  const actorId = data.user_id ?? e.actor_id ?? "";
  const actor = { id: actorId, name: d.people.get(actorId)?.display_name ?? "Alguém" };
  const action = {
    group_created: "criou a liga",
    member_joined: "entrou na liga",
    gym_created: "abriu um ginásio",
    competition_started: "deu a largada",
    champion: "é o campeão",
  }[item.type];

  return (
    <article className="border-b border-white/[0.06] pb-4 pt-1">
      <header className="flex items-center gap-3 px-4 py-2.5">
        <Link href={`/g/${d.group.id}/players/${actorId}`} className="shrink-0" aria-label={`Perfil de ${actor.name}`}>
          <Avatar avatar={d.people.get(actorId)?.avatar} name={actor.name} id={actorId} size={38} />
        </Link>
        <p className="min-w-0 flex-1 truncate text-[15px] leading-tight text-fog">
          <Link href={`/g/${d.group.id}/players/${actorId}`} className="font-semibold text-white">{nameOf(d, actorId)}</Link> {action}
        </p>
        <span className="shrink-0 text-[13px] text-mist">{fmtRelative(item.at)}</span>
      </header>
      <SocialPost
        target={{ event: e.id }}
        me={me}
        people={people}
        author={actor}
        artwork={<MomentArt d={d} item={item} actorId={actorId} />}
        status={<MomentLink d={d} item={item} />}
        likes={item.social.likes}
        liked={item.social.liked}
        comments={[]}
      />
    </article>
  );
}

/** Atalho ao lado do curtir (a arte em si não tem botões, para o toque duplo funcionar). */
function MomentLink({ d, item }: { d: GroupData; item: Moment }) {
  const data = (item.event.data ?? {}) as Record<string, string>;
  if (item.type === "gym_created" && data.gym_id && d.gymById.has(data.gym_id)) {
    return <Link href={`/g/${d.group.id}/gyms/${data.gym_id}`} className="btn-secondary btn-sm">Ver ginásio</Link>;
  }
  if (item.type === "competition_started" && d.group.status === "active") {
    return <Link href={`/g/${d.group.id}/gyms`} className="btn-primary btn-sm">Desafiar</Link>;
  }
  return null;
}

/** Arte do post automático, no formato de uma foto (4:5, de ponta a ponta). */
function MomentArt({ d, item, actorId }: { d: GroupData; item: Moment; actorId: string }) {
  const data = (item.event.data ?? {}) as Record<string, string>;
  const actorName = d.people.get(actorId)?.display_name ?? "Alguém";
  const first = actorName.split(" ")[0];
  const frame = (bg: string, children: React.ReactNode) => (
    <div className="relative flex aspect-[4/5] w-full flex-col items-center justify-center overflow-hidden px-8 text-center" style={{ background: bg }}>
      {/* trama de hexágonos discreta ao fundo */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden>
        <defs>
          <pattern id={`hex-${item.event.id}`} width="56" height="48.5" patternUnits="userSpaceOnUse" patternTransform="scale(1.2)">
            <polygon points="28,2 52,14 52,38 28,50 4,38 4,14" fill="none" stroke="white" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#hex-${item.event.id})`} />
      </svg>
      <div className="relative flex flex-col items-center">{children}</div>
    </div>
  );
  const kicker = (t: string) => <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">{t}</p>;
  const title = (t: string) => <p className="mt-3 font-display text-[34px] font-extrabold leading-[1.05] tracking-tight text-white text-balance">{t}</p>;
  const sub = (t: React.ReactNode) => <p className="mt-3 max-w-[26ch] text-base text-white/80 text-pretty">{t}</p>;
  const ringed = (size: number) => (
    <span className="inline-flex rounded-full bg-gradient-to-tr from-gold via-ember to-[#e2457a] p-[4px]">
      <span className="flex rounded-full bg-ink p-[4px]">
        <Avatar avatar={d.people.get(actorId)?.avatar} name={actorName} id={actorId} size={size} />
      </span>
    </span>
  );

  if (item.type === "gym_created") {
    const gym = data.gym_id ? d.gymById.get(data.gym_id) : undefined;
    const category = (gym?.category ?? data.category) as keyof typeof CATEGORIES;
    const cat = CATEGORIES[category];
    if (!cat) return null;
    return frame(
      `radial-gradient(90% 70% at 50% 35%, color-mix(in oklab, ${cat.color} 55%, #0d0c0b), #0d0c0b)`,
      <>
        {kicker("Novo ginásio")}
        <div className="mt-6"><Insignia category={category} size={150} title={insigniaName(category)} /></div>
        {title(gym?.name ?? data.name ?? "Ginásio")}
        {sub(<>Líder: {first} · vale a {insigniaName(category)}</>)}
      </>,
    );
  }

  if (item.type === "member_joined") {
    return frame(
      "radial-gradient(90% 70% at 50% 35%, color-mix(in oklab, var(--color-gold) 38%, #0d0c0b), #0d0c0b)",
      <>
        {kicker("Novo desafiante")}
        <div className="mt-6">{ringed(128)}</div>
        {title(actorId === d.user.id ? "Você chegou" : `${first} chegou`)}
        {sub(`Mais um na disputa pelas insígnias de ${d.group.name}.`)}
      </>,
    );
  }

  if (item.type === "group_created") {
    return frame(
      "radial-gradient(90% 70% at 50% 35%, color-mix(in oklab, var(--color-info) 30%, #0d0c0b), #0d0c0b)",
      <>
        {kicker("Nova liga")}
        <div className="mt-6 grid h-28 w-28 place-items-center rounded-full bg-white/10 text-white">
          <Users className="h-14 w-14" strokeWidth={1.5} aria-hidden />
        </div>
        {title(d.group.name)}
        {sub(`Criada por ${first}. Que comecem os desafios.`)}
      </>,
    );
  }

  if (item.type === "competition_started") {
    return frame(
      "radial-gradient(90% 70% at 50% 35%, color-mix(in oklab, var(--color-ember) 45%, #0d0c0b), #0d0c0b)",
      <>
        {kicker("Começou")}
        <Swords className="mt-6 h-20 w-20 text-white" strokeWidth={1.5} aria-hidden />
        {title("Os ginásios estão abertos")}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {d.gyms.map((g) => <Insignia key={g.id} category={g.category} size={44} title={g.name} />)}
        </div>
      </>,
    );
  }

  return frame(
    "radial-gradient(90% 70% at 50% 35%, color-mix(in oklab, var(--color-gold) 60%, #0d0c0b), #0d0c0b)",
    <>
      <Crown className="h-12 w-12 text-gold" strokeWidth={1.5} aria-hidden />
      <div className="mt-4">{ringed(128)}</div>
      {title(actorId === d.user.id ? "Você é o campeão" : `${first} é o campeão`)}
      {sub("Juntou todas as insígnias.")}
    </>,
  );
}

function EventLines({ d, events }: { d: GroupData; events: Extract<FeedItem, { kind: "events" }>["events"] }) {
  return (
    <ul className="space-y-3 border-b border-white/[0.06] px-4 py-4">
      {events.map((e) => {
        const data = (e.data ?? {}) as Record<string, string>;
        const whoId = data.user_id ?? e.actor_id ?? "";
        const who = d.people.get(whoId);
        return (
          <li key={e.id} className="flex items-center gap-3">
            {who ? <Avatar avatar={who.avatar} name={who.display_name} id={whoId} size={28} /> : <span className="mx-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-mist/50" aria-hidden />}
            <p className="min-w-0 flex-1 text-sm leading-snug text-fog">
              {describe(d, e, whoId === d.user.id)} <span className="whitespace-nowrap text-xs text-mist">{fmtRelative(e.created_at)}</span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}
