-- Feed social: comprovações (fotos/vídeos) ficam visíveis a todos os membros do grupo.
-- O nome e o texto do desafio secreto continuam restritos (policy challenges_read).

create or replace function public.can_view_proof(p_name text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare v_parts text[] := string_to_array(p_name, '/');
begin
  if array_length(v_parts, 1) <> 3 then return false; end if;
  return exists (
    select 1 from attempts a
    where a.id::text = v_parts[2] and is_member(a.group_id)
  );
end $$;

drop policy if exists proofs_read on public.proofs;
create policy proofs_read on public.proofs for select to authenticated using (
  exists (select 1 from public.attempts a where a.id = proofs.attempt_id and public.is_member(a.group_id))
);
