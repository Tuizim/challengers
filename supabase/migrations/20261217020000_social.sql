-- Feed social.
-- Curtidas: em tentativas (comprovação/batalha) e em acontecimentos automáticos (evento:
-- alguém entrou, abriu um ginásio, a competição começou...). Exatamente um dos dois é preenchido.
-- Comentários: só em tentativas. Posts automáticos são "imagens" que só se curte.

create table public.post_likes (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid references public.attempts (id) on delete cascade,
  event_id bigint references public.events (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  check (num_nonnulls(attempt_id, event_id) = 1)
);
create unique index on public.post_likes (attempt_id, user_id) where attempt_id is not null;
create unique index on public.post_likes (event_id, user_id) where event_id is not null;

create table public.post_comments (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index on public.post_comments (attempt_id, created_at);

alter table public.post_likes enable row level security;
alter table public.post_comments enable row level security;
revoke insert, update, delete on public.post_likes, public.post_comments from anon, authenticated;

-- Grupo dono do post (tentativa ou evento).
create or replace function public._post_group(p_attempt uuid, p_event bigint)
returns uuid language sql stable security definer set search_path = public as $$
  select coalesce(
    (select group_id from attempts where id = p_attempt),
    (select group_id from events where id = p_event)
  );
$$;
revoke execute on function public._post_group from public, anon;

create policy post_likes_read on public.post_likes for select to authenticated
  using (public.is_member(public._post_group(attempt_id, event_id)));
create policy post_comments_read on public.post_comments for select to authenticated
  using (public.is_member(public._post_group(attempt_id, null)));

-- Curtir/descurtir. Retorna o novo estado.
create or replace function public.toggle_like(p_attempt uuid default null, p_event bigint default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_uid uuid := _require_auth(); v_group uuid;
begin
  if num_nonnulls(p_attempt, p_event) <> 1 then raise exception 'Post inválido'; end if;
  v_group := _post_group(p_attempt, p_event);
  if v_group is null or not is_member(v_group) then raise exception 'Post não encontrado'; end if;
  delete from post_likes where user_id = v_uid
    and attempt_id is not distinct from p_attempt and event_id is not distinct from p_event;
  if found then return false; end if;
  insert into post_likes (attempt_id, event_id, user_id) values (p_attempt, p_event, v_uid);
  return true;
end $$;

create or replace function public.add_comment(p_attempt uuid, p_body text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_uid uuid := _require_auth(); a attempts; v_id uuid; v_name text;
begin
  select * into a from attempts where id = p_attempt;
  if not found or not is_member(a.group_id) then raise exception 'Post não encontrado'; end if;
  if coalesce(trim(p_body), '') = '' then raise exception 'Escreva algo antes de enviar'; end if;
  insert into post_comments (attempt_id, user_id, body) values (p_attempt, v_uid, trim(p_body)) returning id into v_id;
  if a.challenger_id <> v_uid then
    select display_name into v_name from profiles where id = v_uid;
    perform _notify(a.challenger_id, a.group_id, 'comment', 'Novo comentário',
      v_name || ': ' || left(trim(p_body), 80), '/g/' || a.group_id || '/attempts/' || a.id);
  end if;
  return v_id;
end $$;

create or replace function public.delete_comment(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from post_comments where id = p_id and user_id = _require_auth();
  if not found then raise exception 'Comentário não encontrado'; end if;
end $$;
