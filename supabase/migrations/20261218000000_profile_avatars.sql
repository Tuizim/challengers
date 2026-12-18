-- Primeiro acesso: nome e avatar são escolhidos pelo jogador, e o avatar só pode ser
-- um dos ids abaixo (arquivos em public/avatars; lista espelhada em src/lib/avatars.ts).
-- avatar nulo = perfil ainda não definido.

alter table public.profiles alter column avatar drop not null, alter column avatar drop default;

update public.profiles set avatar = null
where avatar not in ('arqueira', 'mago', 'exploradora', 'mecanica', 'guerreiro', 'raposa');

alter table public.profiles add constraint profiles_avatar_allowed
  check (avatar in ('arqueira', 'mago', 'exploradora', 'mecanica', 'guerreiro', 'raposa'));

-- O nome provisório não revela o e-mail da pessoa.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, display_name)
  values (new.id, coalesce(nullif(trim(left(trim(new.raw_user_meta_data ->> 'display_name'), 40)), ''), 'Jogador'));
  return new;
end $$;

-- Contas criadas antes de o gatilho existir.
insert into public.profiles (id, display_name)
select id, 'Jogador' from auth.users
on conflict (id) do nothing;

create or replace function public.update_profile(p_display_name text, p_avatar text)
returns void language plpgsql security definer set search_path = public as $$
declare v_uid uuid := _require_auth(); v_name text := trim(coalesce(p_display_name, ''));
begin
  if char_length(v_name) not between 2 and 40 then
    raise exception 'O nome deve ter de 2 a 40 caracteres';
  end if;
  if p_avatar is null or p_avatar not in ('arqueira', 'mago', 'exploradora', 'mecanica', 'guerreiro', 'raposa') then
    raise exception 'Escolha um dos avatares disponíveis';
  end if;
  insert into profiles (id, display_name, avatar) values (v_uid, v_name, p_avatar)
  on conflict (id) do update set display_name = excluded.display_name, avatar = excluded.avatar;
end $$;
