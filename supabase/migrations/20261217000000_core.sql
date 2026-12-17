-- =====================================================================
-- CHALLENGERS — núcleo do banco de dados
-- Todas as regras críticas (limite diário, exclusividade de categoria,
-- sorteio, concessão de insígnias, campeão) são garantidas aqui.
-- O frontend nunca escreve diretamente nas tabelas: usa as funções RPC.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type public.gym_category as enum (
  'forca', 'velocidade', 'resistencia', 'precisao', 'intelecto',
  'estrategia', 'agilidade', 'criatividade', 'habilidade', 'coragem'
);
create type public.group_status as enum ('setup', 'active', 'finished');
create type public.challenge_kind as enum ('individual', 'battle');
create type public.proof_type as enum ('photo', 'video', 'screenshot', 'in_person');
create type public.challenge_status as enum ('draft', 'active', 'inactive');
create type public.attempt_status as enum (
  'in_progress',      -- iniciada / em andamento / aguardando comprovação
  'awaiting_review',  -- comprovação enviada, aguardando o líder
  'approved',
  'rejected',
  'abandoned',
  'cancelled'         -- cancelamento administrativo/autorizado
);
create type public.battle_result as enum ('win', 'loss', 'draw', 'cancelled');

-- ---------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  avatar text not null default '🧭',
  created_at timestamptz not null default now()
);

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 60),
  description text check (char_length(description) <= 280),
  emblem text not null default '🏆',
  invite_code text not null unique,
  invite_active boolean not null default true,
  timezone text not null default 'America/Sao_Paulo',
  min_participants int not null default 3 check (min_participants between 2 and 10),
  status public.group_status not null default 'setup',
  champion_id uuid references public.profiles (id),
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz
);

create table public.group_members (
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  is_owner boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index on public.group_members (user_id);

create table public.gyms (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  leader_id uuid not null references public.profiles (id) on delete cascade,
  category public.gym_category not null,
  name text not null check (char_length(name) between 2 and 60),
  description text check (char_length(description) <= 500),
  emblem text not null default '🏛️',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (group_id, category),   -- RN003
  unique (group_id, leader_id)   -- RN001
);

create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms (id) on delete cascade,
  kind public.challenge_kind not null,
  name text not null check (char_length(name) between 2 and 80),
  description text not null check (char_length(description) between 1 and 2000),
  proof_type public.proof_type not null,
  criteria text not null check (char_length(criteria) between 1 and 2000),
  rules text check (char_length(rules) <= 2000),
  victory_criteria text check (char_length(victory_criteria) <= 1000),
  conditions text check (char_length(conditions) <= 1000),
  status public.challenge_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (kind = 'individual' or (rules is not null and victory_criteria is not null))
);
create index on public.challenges (gym_id, kind, status);

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  gym_id uuid not null references public.gyms (id) on delete cascade,
  challenge_id uuid not null references public.challenges (id),
  challenger_id uuid not null references public.profiles (id) on delete cascade,
  kind public.challenge_kind not null,
  status public.attempt_status not null default 'in_progress',
  battle_result public.battle_result,
  local_date date not null,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  proof_note text check (char_length(proof_note) <= 1000),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles (id),
  review_reason text check (char_length(review_reason) <= 1000),
  ended_at timestamptz
);
-- RN006/RN007: um início de desafio por dia por participante (no grupo), à prova de corrida.
create unique index attempts_one_per_day on public.attempts (group_id, challenger_id, local_date);
-- Uma tentativa aberta por ginásio e participante (10.5).
create unique index attempts_one_open_per_gym on public.attempts (gym_id, challenger_id)
  where status in ('in_progress', 'awaiting_review');
create index on public.attempts (group_id, started_at desc);
create index on public.attempts (gym_id, status);

create table public.proofs (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  storage_path text not null unique,
  mime_type text not null,
  size_bytes bigint not null,
  created_at timestamptz not null default now()
);

create table public.badges (
  seq bigint generated always as identity,          -- RN027: ordem de conquista
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  gym_id uuid not null references public.gyms (id) on delete cascade,
  attempt_id uuid not null references public.attempts (id),
  earned_at timestamptz not null default now(),
  primary key (user_id, gym_id)                       -- RN023/RN024
);
create index on public.badges (group_id, seq);

create table public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  group_id uuid references public.groups (id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.notifications (user_id, created_at desc);

-- Feed público do grupo (dados já sanitizados: nunca revela desafios secretos).
create table public.events (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.groups (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  type text not null,
  data jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index on public.events (group_id, created_at desc);

-- Auditoria completa (inclui resultado do sorteio). Sem acesso pelo cliente.
create table public.audit_log (
  id bigint generated always as identity primary key,
  group_id uuid,
  actor_id uuid,
  action text not null,
  entity text,
  entity_id uuid,
  data jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Funções auxiliares
-- ---------------------------------------------------------------------
create or replace function public.is_member(p_group uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from group_members where group_id = p_group and user_id = auth.uid());
$$;

create or replace function public.shares_group(p_user uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select p_user = auth.uid() or exists (
    select 1 from group_members a join group_members b on a.group_id = b.group_id
    where a.user_id = auth.uid() and b.user_id = p_user
  );
$$;

create or replace function public.group_today(p_group uuid)
returns date language sql stable security definer set search_path = public as $$
  select (now() at time zone timezone)::date from groups where id = p_group;
$$;

create or replace function public._notify(p_user uuid, p_group uuid, p_type text, p_title text, p_body text, p_link text)
returns void language sql security definer set search_path = public as $$
  insert into notifications (user_id, group_id, type, title, body, link)
  values (p_user, p_group, p_type, p_title, p_body, p_link);
$$;

create or replace function public._event(p_group uuid, p_type text, p_data jsonb)
returns void language sql security definer set search_path = public as $$
  insert into events (group_id, actor_id, type, data) values (p_group, auth.uid(), p_type, coalesce(p_data, '{}'));
$$;

create or replace function public._audit(p_group uuid, p_action text, p_entity text, p_entity_id uuid, p_data jsonb)
returns void language sql security definer set search_path = public as $$
  insert into audit_log (group_id, actor_id, action, entity, entity_id, data)
  values (p_group, auth.uid(), p_action, p_entity, p_entity_id, coalesce(p_data, '{}'));
$$;

create or replace function public._require_auth()
returns uuid language plpgsql stable as $$
begin
  if auth.uid() is null then raise exception 'Não autenticado' using errcode = '28000'; end if;
  return auth.uid();
end $$;

create or replace function public._category_label(c public.gym_category)
returns text language sql immutable as $$
  select case c
    when 'forca' then 'Força' when 'velocidade' then 'Velocidade' when 'resistencia' then 'Resistência'
    when 'precisao' then 'Precisão' when 'intelecto' then 'Intelecto' when 'estrategia' then 'Estratégia'
    when 'agilidade' then 'Agilidade' when 'criatividade' then 'Criatividade'
    when 'habilidade' then 'Habilidade' when 'coragem' then 'Coragem' end;
$$;

create or replace function public._new_invite_code()
returns text language sql volatile as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '')
  from generate_series(1, 8);
$$;

-- Perfil criado automaticamente no cadastro
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, display_name)
  values (new.id, left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1)), 40));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- RLS — leitura controlada; nenhuma escrita direta pelo cliente
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.gyms enable row level security;
alter table public.challenges enable row level security;
alter table public.attempts enable row level security;
alter table public.proofs enable row level security;
alter table public.badges enable row level security;
alter table public.notifications enable row level security;
alter table public.events enable row level security;
alter table public.audit_log enable row level security;

create policy profiles_read on public.profiles for select to authenticated using (public.shares_group(id));
create policy groups_read on public.groups for select to authenticated using (public.is_member(id));
create policy members_read on public.group_members for select to authenticated using (public.is_member(group_id));
create policy gyms_read on public.gyms for select to authenticated using (public.is_member(group_id));
create policy badges_read on public.badges for select to authenticated using (public.is_member(group_id));
create policy attempts_read on public.attempts for select to authenticated using (public.is_member(group_id));
create policy events_read on public.events for select to authenticated using (public.is_member(group_id));
create policy notifications_read on public.notifications for select to authenticated using (user_id = auth.uid());

-- RN010 / 7.3: desafios individuais só são visíveis ao líder e a quem já os sorteou.
-- Batalhas são públicas para o grupo (RN013).
create policy challenges_read on public.challenges for select to authenticated using (
  exists (
    select 1 from public.gyms g
    where g.id = challenges.gym_id
      and (
        g.leader_id = auth.uid()
        or (challenges.kind = 'battle' and challenges.status <> 'draft' and public.is_member(g.group_id))
        or exists (select 1 from public.attempts a where a.challenge_id = challenges.id and a.challenger_id = auth.uid())
      )
  )
);

-- Comprovações: apenas o desafiante e o líder do ginásio.
create policy proofs_read on public.proofs for select to authenticated using (
  exists (
    select 1 from public.attempts a join public.gyms g on g.id = a.gym_id
    where a.id = proofs.attempt_id and (a.challenger_id = auth.uid() or g.leader_id = auth.uid())
  )
);

revoke insert, update, delete, truncate on all tables in schema public from anon, authenticated;
revoke all on public.audit_log from anon, authenticated;
revoke execute on function public._notify, public._event, public._audit, public.handle_new_user from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- Perfil
-- ---------------------------------------------------------------------
create or replace function public.update_profile(p_display_name text, p_avatar text)
returns void language plpgsql security definer set search_path = public as $$
declare v_uid uuid := _require_auth();
begin
  update profiles set
    display_name = coalesce(nullif(trim(p_display_name), ''), display_name),
    avatar = coalesce(nullif(trim(p_avatar), ''), avatar)
  where id = v_uid;
end $$;

-- ---------------------------------------------------------------------
-- Grupos
-- ---------------------------------------------------------------------
create or replace function public.create_group(
  p_name text, p_description text default null, p_emblem text default null,
  p_timezone text default 'America/Sao_Paulo', p_min_participants int default 3
) returns uuid language plpgsql security definer set search_path = public as $$
declare v_uid uuid := _require_auth(); v_id uuid;
begin
  if not exists (select 1 from pg_timezone_names where name = coalesce(p_timezone, 'America/Sao_Paulo')) then
    raise exception 'Fuso horário inválido';
  end if;
  insert into groups (name, description, emblem, invite_code, timezone, min_participants, created_by)
  values (trim(p_name), nullif(trim(p_description), ''), coalesce(nullif(p_emblem, ''), '🏆'),
          _new_invite_code(), coalesce(p_timezone, 'America/Sao_Paulo'), coalesce(p_min_participants, 3), v_uid)
  returning id into v_id;
  insert into group_members (group_id, user_id, is_owner) values (v_id, v_uid, true);
  perform _event(v_id, 'group_created', jsonb_build_object('name', p_name));
  perform _audit(v_id, 'group_created', 'group', v_id, '{}');
  return v_id;
end $$;

create or replace function public._require_owner(p_group uuid)
returns groups language plpgsql security definer set search_path = public as $$
declare g groups;
begin
  select * into g from groups where id = p_group for update;
  if not found then raise exception 'Grupo não encontrado'; end if;
  if not exists (select 1 from group_members where group_id = p_group and user_id = auth.uid() and is_owner) then
    raise exception 'Apenas o criador do grupo pode fazer isso';
  end if;
  return g;
end $$;

create or replace function public.update_group(
  p_group uuid, p_name text, p_description text default null, p_emblem text default null,
  p_timezone text default null, p_min_participants int default null
) returns void language plpgsql security definer set search_path = public as $$
declare g groups := _require_owner(p_group);
begin
  if p_timezone is distinct from g.timezone then
    if g.status <> 'setup' then raise exception 'O fuso horário só pode mudar durante a configuração'; end if;
    if not exists (select 1 from pg_timezone_names where name = p_timezone) then raise exception 'Fuso horário inválido'; end if;
  end if;
  update groups set
    name = trim(p_name),
    description = nullif(trim(p_description), ''),
    emblem = coalesce(nullif(p_emblem, ''), emblem),
    timezone = coalesce(p_timezone, timezone),
    min_participants = case when g.status = 'setup' then coalesce(p_min_participants, min_participants) else min_participants end
  where id = p_group;
end $$;

create or replace function public.regenerate_invite(p_group uuid)
returns text language plpgsql security definer set search_path = public as $$
declare g groups := _require_owner(p_group); v_code text := _new_invite_code();
begin
  update groups set invite_code = v_code, invite_active = true where id = g.id;
  perform _audit(g.id, 'invite_regenerated', 'group', g.id, '{}');
  return v_code;
end $$;

create or replace function public.revoke_invite(p_group uuid)
returns void language plpgsql security definer set search_path = public as $$
declare g groups := _require_owner(p_group);
begin
  update groups set invite_active = false where id = g.id;
  perform _audit(g.id, 'invite_revoked', 'group', g.id, '{}');
end $$;

create or replace function public.group_by_invite(p_code text)
returns table (id uuid, name text, description text, emblem text, status public.group_status, member_count bigint, already_member boolean)
language sql stable security definer set search_path = public as $$
  select g.id, g.name, g.description, g.emblem, g.status,
         (select count(*) from group_members m where m.group_id = g.id),
         exists (select 1 from group_members m where m.group_id = g.id and m.user_id = auth.uid())
  from groups g where g.invite_code = upper(trim(p_code)) and g.invite_active and auth.uid() is not null;
$$;

create or replace function public.join_group(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_uid uuid := _require_auth(); g groups; v_name text; m record;
begin
  select * into g from groups where invite_code = upper(trim(p_code)) and invite_active for update;
  if not found then raise exception 'Convite inválido ou revogado'; end if;
  if exists (select 1 from group_members where group_id = g.id and user_id = v_uid) then
    raise exception 'Você já participa deste grupo';
  end if;
  if g.status <> 'setup' then raise exception 'A competição deste grupo já começou'; end if;
  insert into group_members (group_id, user_id) values (g.id, v_uid);
  select display_name into v_name from profiles where id = v_uid;
  for m in select user_id from group_members where group_id = g.id and user_id <> v_uid loop
    perform _notify(m.user_id, g.id, 'member_joined', 'Novo participante', v_name || ' entrou em ' || g.name, '/g/' || g.id);
  end loop;
  perform _event(g.id, 'member_joined', '{}');
  perform _audit(g.id, 'member_joined', 'group', g.id, '{}');
  return g.id;
end $$;

-- Saída voluntária ou remoção: somente durante a configuração (com competição em
-- andamento, a saída alteraria o total de insígnias de todos).
create or replace function public._remove_member(p_group uuid, p_user uuid)
returns void language plpgsql security definer set search_path = public as $$
declare g groups; v_next uuid;
begin
  select * into g from groups where id = p_group for update;
  if g.status = 'active' then
    raise exception 'Não é possível sair com a competição em andamento';
  end if;
  if g.status = 'setup' then
    delete from gyms where group_id = p_group and leader_id = p_user;
  end if;
  delete from group_members where group_id = p_group and user_id = p_user;
  if not exists (select 1 from group_members where group_id = p_group) then
    if g.status = 'setup' then delete from groups where id = p_group; end if;
    return;
  end if;
  if not exists (select 1 from group_members where group_id = p_group and is_owner) then
    select user_id into v_next from group_members where group_id = p_group order by joined_at limit 1;
    update group_members set is_owner = true where group_id = p_group and user_id = v_next;
  end if;
  perform _event(p_group, 'member_left', '{}');
  perform _audit(p_group, 'member_removed', 'profile', p_user, '{}');
end $$;
revoke execute on function public._remove_member from public, anon, authenticated;

create or replace function public.leave_group(p_group uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_member(p_group) then raise exception 'Você não participa deste grupo'; end if;
  perform _remove_member(p_group, auth.uid());
end $$;

create or replace function public.remove_member(p_group uuid, p_user uuid)
returns void language plpgsql security definer set search_path = public as $$
declare g groups := _require_owner(p_group);
begin
  if p_user = auth.uid() then raise exception 'Use "sair do grupo"'; end if;
  if g.status <> 'setup' then raise exception 'Participantes só podem ser removidos durante a configuração'; end if;
  perform _remove_member(p_group, p_user);
end $$;

-- ---------------------------------------------------------------------
-- Ginásios
-- ---------------------------------------------------------------------
create or replace function public.save_gym(
  p_group uuid, p_category public.gym_category, p_name text default null, p_description text default null, p_emblem text default null
) returns uuid language plpgsql security definer set search_path = public as $$
declare v_uid uuid := _require_auth(); g groups; v_gym gyms; v_id uuid; v_name text;
begin
  -- Nome é opcional: sem nome, vira "Ginásio de <Categoria>".
  v_name := coalesce(nullif(trim(p_name), ''), 'Ginásio de ' || _category_label(p_category));
  select * into g from groups where id = p_group for update;
  if not found or not is_member(p_group) then raise exception 'Grupo não encontrado'; end if;
  if g.status = 'finished' then raise exception 'A competição já foi encerrada'; end if;
  select * into v_gym from gyms where group_id = p_group and leader_id = v_uid;
  if exists (select 1 from gyms where group_id = p_group and category = p_category and leader_id <> v_uid) then
    raise exception 'A categoria % já pertence a outro ginásio deste grupo', _category_label(p_category);
  end if;
  if v_gym.id is not null then
    if v_gym.category <> p_category and g.status <> 'setup' then
      raise exception 'A categoria não pode ser alterada depois do início da competição';
    end if;
    update gyms set category = p_category, name = v_name, description = nullif(trim(p_description), ''),
      emblem = coalesce(nullif(p_emblem, ''), emblem), updated_at = now()
    where id = v_gym.id;
    v_id := v_gym.id;
  else
    if g.status <> 'setup' then raise exception 'Ginásios só podem ser criados durante a configuração'; end if;
    insert into gyms (group_id, leader_id, category, name, description, emblem)
    values (p_group, v_uid, p_category, v_name, nullif(trim(p_description), ''), coalesce(nullif(p_emblem, ''), '🏛️'))
    returning id into v_id;
    perform _event(p_group, 'gym_created', jsonb_build_object('gym_id', v_id, 'category', p_category, 'name', v_name));
  end if;
  perform _audit(p_group, 'gym_saved', 'gym', v_id, jsonb_build_object('category', p_category));
  return v_id;
exception when unique_violation then
  raise exception 'A categoria % já pertence a outro ginásio deste grupo', _category_label(p_category);
end $$;

-- ---------------------------------------------------------------------
-- Desafios
-- ---------------------------------------------------------------------
create or replace function public.save_challenge(
  p_gym uuid, p_kind public.challenge_kind, p_name text, p_description text,
  p_proof_type public.proof_type, p_criteria text,
  p_status public.challenge_status, p_id uuid default null,
  p_rules text default null, p_victory_criteria text default null, p_conditions text default null
) returns uuid language plpgsql security definer set search_path = public as $$
declare v_uid uuid := _require_auth(); v_gym gyms; c challenges; v_id uuid;
begin
  select * into v_gym from gyms where id = p_gym;
  if not found or v_gym.leader_id <> v_uid then raise exception 'Apenas o líder pode gerenciar este ginásio'; end if;
  if coalesce(trim(p_name), '') = '' or coalesce(trim(p_description), '') = '' or coalesce(trim(p_criteria), '') = '' then
    raise exception 'Nome, descrição e critérios de conclusão são obrigatórios';
  end if;
  if p_kind = 'battle' and (coalesce(trim(p_rules), '') = '' or coalesce(trim(p_victory_criteria), '') = '') then
    raise exception 'Batalhas exigem regras e critério de vitória';
  end if;

  if p_id is not null then
    select * into c from challenges where id = p_id and gym_id = p_gym for update;
    if not found then raise exception 'Desafio não encontrado'; end if;
    if exists (select 1 from attempts where challenge_id = p_id) then
      raise exception 'Este desafio já foi utilizado e não pode mais ser editado (apenas ativado/desativado)';
    end if;
    if c.status <> 'draft' and p_status = 'draft' then
      raise exception 'Um desafio disponibilizado não volta a ser rascunho';
    end if;
    update challenges set kind = p_kind, name = trim(p_name), description = trim(p_description),
      proof_type = p_proof_type, criteria = trim(p_criteria),
      rules = nullif(trim(p_rules), ''), victory_criteria = nullif(trim(p_victory_criteria), ''),
      conditions = nullif(trim(p_conditions), ''),
      status = p_status, updated_at = now()
    where id = p_id;
    v_id := p_id;
  else
    insert into challenges (gym_id, kind, name, description, proof_type, criteria, rules,
                            victory_criteria, conditions, status)
    values (p_gym, p_kind, trim(p_name), trim(p_description), p_proof_type, trim(p_criteria),
            nullif(trim(p_rules), ''), nullif(trim(p_victory_criteria), ''), nullif(trim(p_conditions), ''),
            p_status)
    returning id into v_id;
  end if;
  perform _audit(v_gym.group_id, 'challenge_saved', 'challenge', v_id, jsonb_build_object('status', p_status));
  return v_id;
end $$;

create or replace function public.set_challenge_status(p_id uuid, p_status public.challenge_status)
returns void language plpgsql security definer set search_path = public as $$
declare c challenges; v_gym gyms;
begin
  select * into c from challenges where id = p_id for update;
  select * into v_gym from gyms where id = c.gym_id;
  if not found or v_gym.leader_id <> auth.uid() then raise exception 'Apenas o líder pode gerenciar este ginásio'; end if;
  if p_status = 'draft' and c.status <> 'draft' then raise exception 'Um desafio disponibilizado não volta a ser rascunho'; end if;
  update challenges set status = p_status, updated_at = now() where id = p_id;
  perform _audit(v_gym.group_id, 'challenge_status', 'challenge', p_id, jsonb_build_object('status', p_status));
end $$;

create or replace function public.delete_challenge(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare c challenges; v_gym gyms;
begin
  select * into c from challenges where id = p_id for update;
  select * into v_gym from gyms where id = c.gym_id;
  if not found or v_gym.leader_id <> auth.uid() then raise exception 'Apenas o líder pode gerenciar este ginásio'; end if;
  if exists (select 1 from attempts where challenge_id = p_id) then
    raise exception 'Desafios já utilizados não podem ser excluídos — desative-o para preservar o histórico';
  end if;
  delete from challenges where id = p_id;
end $$;

-- Disponibilidade sem revelar conteúdo: quantos desafios ativos por tipo.
create or replace function public.gym_availability(p_gym uuid)
returns table (kind public.challenge_kind, active_count bigint)
language sql stable security definer set search_path = public as $$
  select c.kind, count(*)
  from challenges c join gyms g on g.id = c.gym_id
  where c.gym_id = p_gym and c.status = 'active' and is_member(g.group_id)
  group by c.kind;
$$;

-- ---------------------------------------------------------------------
-- Início da competição
-- ---------------------------------------------------------------------
create or replace function public.competition_readiness(p_group uuid)
returns table (user_id uuid, display_name text, has_gym boolean, active_individual bigint, active_battles bigint)
language sql stable security definer set search_path = public as $$
  select m.user_id, p.display_name, g.id is not null,
    (select count(*) from challenges c where c.gym_id = g.id and c.kind = 'individual' and c.status = 'active'),
    (select count(*) from challenges c where c.gym_id = g.id and c.kind = 'battle' and c.status = 'active')
  from group_members m join profiles p on p.id = m.user_id
  left join gyms g on g.group_id = m.group_id and g.leader_id = m.user_id
  where m.group_id = p_group and is_member(p_group)
  order by m.joined_at;
$$;

create or replace function public.start_competition(p_group uuid)
returns void language plpgsql security definer set search_path = public as $$
declare g groups := _require_owner(p_group); v_count int; m record;
begin
  if g.status <> 'setup' then raise exception 'A competição já foi iniciada'; end if;
  select count(*) into v_count from group_members where group_id = p_group;
  if v_count < g.min_participants then
    raise exception 'São necessários pelo menos % participantes (atualmente %)', g.min_participants, v_count;
  end if;
  if exists (select 1 from competition_readiness(p_group) r
             where not r.has_gym or r.active_individual = 0 or r.active_battles = 0) then
    raise exception 'Todos os participantes precisam de um ginásio com ao menos 1 desafio individual e 1 batalha ativos';
  end if;
  update groups set status = 'active', started_at = now(), invite_active = false where id = p_group;
  for m in select user_id from group_members where group_id = p_group loop
    perform _notify(m.user_id, p_group, 'competition_started', 'A competição começou!', 'Os ginásios de ' || g.name || ' estão abertos.', '/g/' || p_group);
  end loop;
  perform _event(p_group, 'competition_started', '{}');
  perform _audit(p_group, 'competition_started', 'group', p_group, '{}');
end $$;

-- ---------------------------------------------------------------------
-- Tentativas
-- ---------------------------------------------------------------------
create or replace function public.my_daily_status(p_group uuid)
returns table (today date, used_today boolean, attempt_id uuid, next_reset timestamptz)
language sql stable security definer set search_path = public as $$
  select t.today,
         a.id is not null,
         a.id,
         ((t.today + 1)::timestamp at time zone g.timezone)
  from groups g
  cross join lateral (select (now() at time zone g.timezone)::date as today) t
  left join attempts a on a.group_id = g.id and a.challenger_id = auth.uid() and a.local_date = t.today
  where g.id = p_group and is_member(p_group);
$$;


create or replace function public.start_attempt(
  p_gym uuid, p_kind public.challenge_kind, p_battle uuid default null
) returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := _require_auth(); v_gym gyms; g groups; c challenges; v_today date;
  v_pool int; v_attempt uuid; v_name text;
begin
  select * into v_gym from gyms where id = p_gym;
  if not found or not is_member(v_gym.group_id) then raise exception 'Ginásio não encontrado'; end if;
  select * into g from groups where id = v_gym.group_id;
  -- serializa inícios do mesmo participante no grupo
  perform pg_advisory_xact_lock(hashtextextended(g.id::text || v_uid::text, 0));

  if g.status <> 'active' then raise exception 'A competição não está em andamento'; end if;
  if v_gym.leader_id = v_uid then raise exception 'Você não pode desafiar o seu próprio ginásio'; end if;
  if exists (select 1 from badges where user_id = v_uid and gym_id = p_gym) then
    raise exception 'Você já conquistou a insígnia deste ginásio';                       -- RN024
  end if;
  v_today := (now() at time zone g.timezone)::date;
  if exists (select 1 from attempts where group_id = g.id and challenger_id = v_uid and local_date = v_today) then
    raise exception 'Você já iniciou um desafio hoje. Volte amanhã!';                   -- RN006/RN007
  end if;
  if exists (select 1 from attempts where gym_id = p_gym and challenger_id = v_uid
             and status in ('in_progress', 'awaiting_review')) then
    raise exception 'Você já tem uma tentativa aberta neste ginásio';
  end if;

  if p_kind = 'individual' then
    select count(*) into v_pool from challenges
      where gym_id = p_gym and kind = 'individual' and status = 'active';
    -- RN011/RN028: sorteio no servidor entre os ativos; prioriza os que o jogador ainda não recebeu
    select ch.* into c from challenges ch
      where ch.gym_id = p_gym and ch.kind = 'individual' and ch.status = 'active'
      order by exists (select 1 from attempts a where a.challenge_id = ch.id and a.challenger_id = v_uid), random()
      limit 1;
    if not found then raise exception 'Este ginásio não tem desafios secretos ativos'; end if;
  else
    select * into c from challenges where id = p_battle and gym_id = p_gym and kind = 'battle';
    if not found then raise exception 'Batalha não encontrada'; end if;
    if c.status <> 'active' then raise exception 'Esta batalha não está ativa'; end if;      -- RN029
  end if;

  insert into attempts (group_id, gym_id, challenge_id, challenger_id, kind, local_date)
  values (g.id, p_gym, c.id, v_uid, c.kind, v_today)
  returning id into v_attempt;

  select display_name into v_name from profiles where id = v_uid;
  if c.kind = 'individual' then
    perform _notify(v_gym.leader_id, g.id, 'challenge_received', 'Novo desafio recebido',
      v_name || ' sorteou um desafio secreto no seu ginásio.', '/g/' || g.id || '/attempts/' || v_attempt);
    perform _notify(v_uid, g.id, 'challenge_revealed', 'Desafio revelado', c.name, '/g/' || g.id || '/attempts/' || v_attempt);
  else
    perform _notify(v_gym.leader_id, g.id, 'battle_started', 'Batalha iniciada',
      v_name || ' desafiou você para "' || c.name || '".', '/g/' || g.id || '/attempts/' || v_attempt);
  end if;
  perform _event(g.id, 'attempt_started', jsonb_build_object('gym_id', p_gym, 'kind', c.kind));
  perform _audit(g.id, 'attempt_started', 'attempt', v_attempt,
    jsonb_build_object('challenge_id', c.id, 'kind', c.kind, 'pool_size', v_pool));
  return v_attempt;
exception when unique_violation then
  raise exception 'Você já iniciou um desafio hoje ou já tem uma tentativa aberta neste ginásio';
end $$;

create or replace function public.submit_proof(p_attempt uuid, p_note text default null, p_paths text[] default '{}')
returns void language plpgsql security definer set search_path = public, storage as $$
declare
  v_uid uuid := _require_auth(); a attempts; c challenges; v_gym gyms; p text; o record;
  v_has_image boolean := false; v_has_video boolean := false; v_name text;
begin
  select * into a from attempts where id = p_attempt for update;
  if not found or a.challenger_id <> v_uid then raise exception 'Tentativa não encontrada'; end if;
  if a.status <> 'in_progress' then raise exception 'Esta tentativa não aceita mais comprovações'; end if;
  select * into c from challenges where id = a.challenge_id;
  select * into v_gym from gyms where id = a.gym_id;

  foreach p in array coalesce(p_paths, '{}') loop
    if p not like a.group_id || '/' || a.id || '/%' then raise exception 'Arquivo inválido'; end if;
    select name, metadata into o from storage.objects where bucket_id = 'proofs' and name = p;
    if not found then raise exception 'Arquivo não encontrado: envie novamente'; end if;
    insert into proofs (attempt_id, storage_path, mime_type, size_bytes)
    values (a.id, p, coalesce(o.metadata ->> 'mimetype', 'application/octet-stream'), coalesce((o.metadata ->> 'size')::bigint, 0))
    on conflict (storage_path) do nothing;
    v_has_image := v_has_image or (o.metadata ->> 'mimetype') like 'image/%';
    v_has_video := v_has_video or (o.metadata ->> 'mimetype') like 'video/%';
  end loop;

  -- RN018: comprovação conforme configuração do desafio
  if c.proof_type in ('photo', 'screenshot') and not v_has_image then
    raise exception 'Este desafio exige o envio de uma imagem';
  elsif c.proof_type = 'video' and not v_has_video then
    raise exception 'Este desafio exige o envio de um vídeo';
  end if;

  update attempts set status = 'awaiting_review', submitted_at = now(), proof_note = nullif(trim(p_note), '')
  where id = a.id;
  select display_name into v_name from profiles where id = v_uid;
  perform _notify(v_gym.leader_id, a.group_id, 'proof_submitted', 'Comprovação enviada',
    v_name || ' enviou a comprovação de "' || c.name || '".', '/g/' || a.group_id || '/attempts/' || a.id);
  perform _audit(a.group_id, 'proof_submitted', 'attempt', a.id, jsonb_build_object('files', coalesce(array_length(p_paths, 1), 0)));
end $$;

create or replace function public.abandon_attempt(p_attempt uuid)
returns void language plpgsql security definer set search_path = public as $$
declare a attempts; v_gym gyms;
begin
  select * into a from attempts where id = p_attempt for update;
  if not found or a.challenger_id <> auth.uid() then raise exception 'Tentativa não encontrada'; end if;
  if a.status <> 'in_progress' then raise exception 'Só é possível desistir de uma tentativa em andamento'; end if;
  update attempts set status = 'abandoned', ended_at = now() where id = a.id;
  select * into v_gym from gyms where id = a.gym_id;
  perform _notify(v_gym.leader_id, a.group_id, 'attempt_abandoned', 'Desistência', 'Um desafiante desistiu de uma tentativa no seu ginásio.', '/g/' || a.group_id || '/attempts/' || a.id);
  perform _event(a.group_id, 'attempt_abandoned', jsonb_build_object('gym_id', a.gym_id, 'kind', a.kind));
  perform _audit(a.group_id, 'attempt_abandoned', 'attempt', a.id, '{}');
end $$;

-- Avaliação pelo líder.
--   individual: 'approve' | 'reject' (reject exige justificativa)
--   batalha:    'win' | 'loss' | 'draw' | 'cancel' (cancel exige justificativa)
create or replace function public.review_attempt(p_attempt uuid, p_decision text, p_reason text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := _require_auth(); a attempts; c challenges; v_gym gyms; g groups;
  v_status attempt_status; v_result battle_result; v_total int; v_mine int; v_name text; m record;
  v_link text;
begin
  select * into a from attempts where id = p_attempt;
  if not found then raise exception 'Tentativa não encontrada'; end if;
  -- trava o grupo: serializa conquistas para definir o campeão pela ordem de confirmação
  select * into g from groups where id = a.group_id for update;
  select * into a from attempts where id = p_attempt for update;
  select * into v_gym from gyms where id = a.gym_id;
  if v_gym.leader_id <> v_uid then raise exception 'Apenas o líder do ginásio avalia esta tentativa'; end if;   -- RN019
  select * into c from challenges where id = a.challenge_id;
  v_link := '/g/' || a.group_id || '/attempts/' || a.id;

  if a.status not in ('in_progress', 'awaiting_review') then raise exception 'Esta tentativa já foi encerrada'; end if;
  if a.kind = 'individual' then
    if p_decision not in ('approve', 'reject') then raise exception 'Decisão inválida'; end if;
    if a.status = 'in_progress' and c.proof_type <> 'in_person' then
      raise exception 'Aguarde o envio da comprovação';
    end if;
    if p_decision = 'reject' and char_length(coalesce(trim(p_reason), '')) < 3 then
      raise exception 'Informe o motivo da reprovação';                                          -- RN021
    end if;
    v_status := case p_decision when 'approve' then 'approved' else 'rejected' end;
  else
    if p_decision not in ('win', 'loss', 'draw', 'cancel') then raise exception 'Resultado inválido'; end if;
    if p_decision = 'cancel' and char_length(coalesce(trim(p_reason), '')) < 3 then
      raise exception 'Informe o motivo do cancelamento';
    end if;
    v_result := case p_decision when 'win' then 'win' when 'loss' then 'loss' when 'draw' then 'draw' else 'cancelled' end;
    v_status := case p_decision when 'win' then 'approved' when 'cancel' then 'cancelled' else 'rejected' end;
  end if;

  update attempts set status = v_status, battle_result = v_result, reviewed_at = now(), reviewed_by = v_uid,
    review_reason = nullif(trim(p_reason), ''), ended_at = now()
  where id = a.id;
  perform _audit(a.group_id, 'attempt_reviewed', 'attempt', a.id,
    jsonb_build_object('decision', p_decision, 'status', v_status));

  select display_name into v_name from profiles where id = a.challenger_id;

  if v_status <> 'approved' then
    if a.kind = 'battle' then
      perform _notify(a.challenger_id, a.group_id, 'battle_result', 'Resultado da batalha',
        case v_result when 'loss' then 'Derrota em "' || c.name || '". Tente novamente outro dia.'
                      when 'draw' then 'Empate em "' || c.name || '". Tente novamente outro dia.'
                      else 'Batalha cancelada: ' || coalesce(p_reason, '') end, v_link);
    else
      perform _notify(a.challenger_id, a.group_id, 'proof_rejected', 'Comprovação reprovada', p_reason, v_link);
    end if;
    perform _event(a.group_id, 'attempt_failed', jsonb_build_object('gym_id', a.gym_id, 'user_id', a.challenger_id, 'kind', a.kind, 'result', coalesce(v_result::text, 'rejected')));
    return;
  end if;

  -- Aprovado: concede a insígnia (RN020)
  insert into badges (group_id, user_id, gym_id, attempt_id) values (a.group_id, a.challenger_id, a.gym_id, a.id)
  on conflict do nothing;
  perform _notify(a.challenger_id, a.group_id, case when a.kind = 'battle' then 'battle_result' else 'proof_approved' end,
    'Insígnia conquistada!', 'Você conquistou a Insígnia ' || case when v_gym.category = 'intelecto' then 'do ' else 'da ' end || _category_label(v_gym.category) || '.', v_link);
  perform _event(a.group_id, 'badge_earned', jsonb_build_object('gym_id', a.gym_id, 'user_id', a.challenger_id, 'category', v_gym.category));
  perform _audit(a.group_id, 'badge_granted', 'attempt', a.id, jsonb_build_object('user_id', a.challenger_id, 'gym_id', a.gym_id));

  -- RN026: o primeiro a conquistar todas as insígnias (todos os ginásios exceto o próprio) vence
  if g.status = 'active' then
    select count(*) into v_total from gyms where group_id = a.group_id and leader_id <> a.challenger_id;
    select count(*) into v_mine from badges where group_id = a.group_id and user_id = a.challenger_id;
    if v_total > 0 and v_mine >= v_total then
      update groups set status = 'finished', champion_id = a.challenger_id, finished_at = now() where id = a.group_id;
      update attempts set status = 'cancelled', ended_at = now(), review_reason = 'Competição encerrada'
        where group_id = a.group_id and status in ('in_progress', 'awaiting_review');
      for m in select user_id from group_members where group_id = a.group_id loop
        perform _notify(m.user_id, a.group_id, 'champion', 'Temos um campeão!',
          v_name || ' conquistou todas as insígnias de ' || g.name || '.', '/g/' || a.group_id);
      end loop;
      perform _event(a.group_id, 'champion', jsonb_build_object('user_id', a.challenger_id));
      perform _audit(a.group_id, 'competition_finished', 'group', a.group_id, jsonb_build_object('champion_id', a.challenger_id));
    end if;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- Ranking
-- ---------------------------------------------------------------------
create or replace function public.group_ranking(p_group uuid)
returns table (
  user_id uuid, display_name text, avatar text, badges bigint, total bigint,
  last_badge_seq bigint, last_badge_at timestamptz, is_champion boolean,
  gym_id uuid, gym_name text, gym_category public.gym_category, gym_emblem text
) language sql stable security definer set search_path = public as $$
  select m.user_id, p.display_name, p.avatar,
    (select count(*) from badges b where b.group_id = m.group_id and b.user_id = m.user_id),
    (select count(*) from gyms x where x.group_id = m.group_id and x.leader_id <> m.user_id),
    (select max(b.seq) from badges b where b.group_id = m.group_id and b.user_id = m.user_id),
    (select max(b.earned_at) from badges b where b.group_id = m.group_id and b.user_id = m.user_id),
    gr.champion_id = m.user_id,
    gy.id, gy.name, gy.category, gy.emblem
  from group_members m
  join profiles p on p.id = m.user_id
  join groups gr on gr.id = m.group_id
  left join gyms gy on gy.group_id = m.group_id and gy.leader_id = m.user_id
  where m.group_id = p_group and is_member(p_group)
  -- mais insígnias primeiro; empate: quem chegou primeiro (menor seq da última conquista)
  order by (gr.champion_id = m.user_id) desc nulls last, 4 desc, 6 asc nulls last, p.display_name;
$$;

-- ---------------------------------------------------------------------
-- Notificações
-- ---------------------------------------------------------------------
create or replace function public.mark_notifications_read(p_ids bigint[] default null)
returns void language sql security definer set search_path = public as $$
  update notifications set read_at = now()
  where user_id = auth.uid() and read_at is null and (p_ids is null or id = any (p_ids));
$$;

-- ---------------------------------------------------------------------
-- Armazenamento de comprovações
-- caminho: {group_id}/{attempt_id}/{arquivo}
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('proofs', 'proofs', false, 52428800, array[
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif',
  'video/mp4', 'video/quicktime', 'video/webm', 'video/3gpp'
]) on conflict (id) do nothing;

create or replace function public.can_upload_proof(p_name text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare v_parts text[] := string_to_array(p_name, '/');
begin
  if array_length(v_parts, 1) <> 3 then return false; end if;
  return exists (
    select 1 from attempts a
    where a.id::text = v_parts[2] and a.group_id::text = v_parts[1]
      and a.challenger_id = auth.uid() and a.status = 'in_progress'
  );
end $$;

create or replace function public.can_view_proof(p_name text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare v_parts text[] := string_to_array(p_name, '/');
begin
  if array_length(v_parts, 1) <> 3 then return false; end if;
  return exists (
    select 1 from attempts a join gyms g on g.id = a.gym_id
    where a.id::text = v_parts[2] and (a.challenger_id = auth.uid() or g.leader_id = auth.uid())
  );
end $$;

create policy proofs_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'proofs' and public.can_upload_proof(name));
create policy proofs_view on storage.objects for select to authenticated
  using (bucket_id = 'proofs' and public.can_view_proof(name));
