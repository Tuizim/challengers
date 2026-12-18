-- Quatro avatares novos: lutador, capitao, campea, treinadora
-- (arquivos em public/avatars; lista espelhada em src/lib/avatars.ts).

alter table public.profiles drop constraint profiles_avatar_allowed;
alter table public.profiles add constraint profiles_avatar_allowed
  check (avatar in ('arqueira', 'mago', 'exploradora', 'mecanica', 'guerreiro', 'raposa', 'lutador', 'capitao', 'campea', 'treinadora'));

create or replace function public.update_profile(p_display_name text, p_avatar text)
returns void language plpgsql security definer set search_path = public as $$
declare v_uid uuid := _require_auth(); v_name text := trim(coalesce(p_display_name, ''));
begin
  if char_length(v_name) not between 2 and 40 then
    raise exception 'O nome deve ter de 2 a 40 caracteres';
  end if;
  if p_avatar is null or p_avatar not in ('arqueira', 'mago', 'exploradora', 'mecanica', 'guerreiro', 'raposa', 'lutador', 'capitao', 'campea', 'treinadora') then
    raise exception 'Escolha um dos avatares disponíveis';
  end if;
  insert into profiles (id, display_name, avatar) values (v_uid, v_name, p_avatar)
  on conflict (id) do update set display_name = excluded.display_name, avatar = excluded.avatar;
end $$;
