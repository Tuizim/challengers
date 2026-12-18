-- Novas categorias de ginásio (rótulos, cores e ícones em src/lib/game.ts).
alter type public.gym_category add value if not exists 'culinaria';
alter type public.gym_category add value if not exists 'musica';
alter type public.gym_category add value if not exists 'danca';
alter type public.gym_category add value if not exists 'teatro';
alter type public.gym_category add value if not exists 'humor';
alter type public.gym_category add value if not exists 'fotografia';
alter type public.gym_category add value if not exists 'estilo';
alter type public.gym_category add value if not exists 'leitura';
alter type public.gym_category add value if not exists 'memoria';
alter type public.gym_category add value if not exists 'disciplina';
alter type public.gym_category add value if not exists 'equilibrio';
alter type public.gym_category add value if not exists 'futebol';
alter type public.gym_category add value if not exists 'natacao';
alter type public.gym_category add value if not exists 'natureza';
alter type public.gym_category add value if not exists 'sorte';

-- Compara como texto: um valor novo de enum não pode ser usado na transação que o cria.
create or replace function public._category_label(c public.gym_category)
returns text language sql immutable as $$
  select case c::text
    when 'forca' then 'Força'
    when 'velocidade' then 'Velocidade'
    when 'resistencia' then 'Resistência'
    when 'precisao' then 'Precisão'
    when 'intelecto' then 'Intelecto'
    when 'estrategia' then 'Estratégia'
    when 'agilidade' then 'Agilidade'
    when 'criatividade' then 'Criatividade'
    when 'habilidade' then 'Habilidade'
    when 'coragem' then 'Coragem'
    when 'culinaria' then 'Culinária'
    when 'musica' then 'Música'
    when 'danca' then 'Dança'
    when 'teatro' then 'Teatro'
    when 'humor' then 'Humor'
    when 'fotografia' then 'Fotografia'
    when 'estilo' then 'Estilo'
    when 'leitura' then 'Leitura'
    when 'memoria' then 'Memória'
    when 'disciplina' then 'Disciplina'
    when 'equilibrio' then 'Equilíbrio'
    when 'futebol' then 'Futebol'
    when 'natacao' then 'Natação'
    when 'natureza' then 'Natureza'
    when 'sorte' then 'Sorte'
  end;
$$;

-- Igual à versão anterior, exceto pelo artigo (do/da) das novas insígnias.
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
    'Insígnia conquistada!', 'Você conquistou a Insígnia '
      || case when v_gym.category::text in ('intelecto', 'teatro', 'humor', 'estilo', 'equilibrio', 'futebol') then 'do ' else 'da ' end
      || _category_label(v_gym.category) || '.', v_link);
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
