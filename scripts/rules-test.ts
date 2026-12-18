/**
 * Teste de integração das regras de negócio contra o Supabase local.
 * Uso: npm run db:reset && npm run test:rules
 */
import { AVATARS } from "../src/lib/avatars";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ANON, SERVICE, URL } from "./local-supabase";
import { execSync } from "node:child_process";


const admin = createClient(URL, SERVICE, { auth: { persistSession: false } });
let passed = 0;
let failed = 0;

function ok(cond: unknown, msg: string) {
  if (cond) {
    passed++;
    console.log("  ✔", msg);
  } else {
    failed++;
    console.log("  ✘", msg);
  }
}
async function expectError(p: PromiseLike<{ error: unknown }>, contains: string, msg: string) {
  const { error } = await p;
  const m = (error as { message?: string } | null)?.message ?? "";
  ok(error && m.toLowerCase().includes(contains.toLowerCase()), `${msg}${error ? ` — "${m}"` : " — (sem erro!)"}`);
}
async function must<T>(p: PromiseLike<{ data: T; error: unknown }>, msg: string): Promise<T> {
  const { data, error } = await p;
  if (error) {
    failed++;
    console.log("  ✘", msg, error);
    throw error;
  }
  passed++;
  console.log("  ✔", msg);
  return data;
}
function sql(q: string) {
  execSync(`docker exec -i supabase_db_challengers psql -U postgres -q -c ${JSON.stringify(q)}`, { stdio: "pipe" });
}

async function user(name: string): Promise<SupabaseClient & { id: string; name: string }> {
  const email = `${name.toLowerCase()}-${Date.now()}@test.local`;
  const { data, error } = await admin.auth.admin.createUser({
    email, password: "senha-forte-123", email_confirm: true, user_metadata: { display_name: name },
  });
  if (error) throw error;
  const c = createClient(URL, ANON, { auth: { persistSession: false } });
  const s = await c.auth.signInWithPassword({ email, password: "senha-forte-123" });
  if (s.error) throw s.error;
  return Object.assign(c, { id: data.user.id, name });
}

type Kind = "individual" | "battle";
function challenge(gym: string, kind: Kind, name: string, extra: Record<string, unknown> = {}) {
  return {
    p_id: null, p_gym: gym, p_kind: kind, p_name: name, p_description: `Descrição de ${name}`,
    p_proof_type: "photo", p_criteria: "Critério objetivo",
    p_rules: kind === "battle" ? "Regras da batalha" : null,
    p_victory_criteria: kind === "battle" ? "Vence quem fizer mais" : null,
    p_conditions: null, p_status: "active", ...extra,
  };
}

async function main() {
  console.log("\n▶ Usuários e grupo");
  const A = await user("Arthur");
  const B = await user("Bia");
  const C = await user("Caio");
  const D = await user("Duda");

  const { data: fresh } = await A.from("profiles").select("avatar").eq("id", A.id).single();
  ok(fresh && fresh.avatar === null, "conta nova começa sem avatar (primeiro acesso pendente)");
  for (const bad of ["https://evil.test/x.png", "../../segredo", "<script>", "🐉", "Mago", "", null]) {
    await expectError(A.rpc("update_profile", { p_display_name: "Arthur", p_avatar: bad }), "avatares disponíveis", `avatar ${JSON.stringify(bad)} é recusado`);
  }
  await expectError(A.rpc("update_profile", { p_display_name: " ", p_avatar: "mago" }), "nome", "nome vazio é recusado");
  for (const { id } of AVATARS.filter((a) => a.id !== "mago")) {
    await must(A.rpc("update_profile", { p_display_name: "Arthur", p_avatar: id }), `avatar ${id} é aceito`);
  }
  await must(A.rpc("update_profile", { p_display_name: "Arthur", p_avatar: "mago" }), "avatar mago é aceito");
  await A.from("profiles").update({ avatar: "raposa" }).eq("id", A.id);
  const { data: kept } = await A.from("profiles").select("avatar").eq("id", A.id).single();
  ok(kept?.avatar === "mago", "escrita direta na tabela não altera o avatar");

  const groupId = await must(A.rpc("create_group", {
    p_name: "Liga dos Amigos", p_description: "teste", p_emblem: "🏆", p_timezone: "America/Sao_Paulo", p_min_participants: 3,
  }), "A cria o grupo");
  const { data: g } = await A.from("groups").select("*").eq("id", groupId).single();
  ok(g?.invite_code?.length === 8, "grupo tem código de convite");
  const { data: hidden } = await D.from("groups").select("*").eq("id", groupId);
  ok(hidden?.length === 0, "não-membro não enxerga o grupo (RLS)");

  await must(B.rpc("join_group", { p_code: g.invite_code }), "B entra pelo convite");
  await expectError(B.rpc("join_group", { p_code: g.invite_code }), "já participa", "B não entra duas vezes");
  await must(C.rpc("join_group", { p_code: g.invite_code.toLowerCase() }), "C entra (código sem diferenciar maiúsculas)");
  await expectError(D.rpc("join_group", { p_code: "XXXXXXXX" }), "inválido", "código inválido é recusado");

  console.log("\n▶ Ginásios e categorias exclusivas");
  const gymA = await must(A.rpc("save_gym", { p_group: groupId, p_category: "forca", p_name: "Ginásio de Ferro", p_description: null, p_emblem: "💪" }), "A cria ginásio de Força");
  await expectError(B.rpc("save_gym", { p_group: groupId, p_category: "forca", p_name: "Outro", p_description: null, p_emblem: null }), "já pertence", "B não pode usar Força (RN003)");
  const gymB = await must(B.rpc("save_gym", { p_group: groupId, p_category: "velocidade", p_name: "Pista Veloz", p_description: null, p_emblem: null }), "B cria ginásio de Velocidade");
  const gymC = await must(C.rpc("save_gym", { p_group: groupId, p_category: "intelecto", p_name: "Biblioteca", p_description: null, p_emblem: null }), "C cria ginásio de Intelecto");
  const again = await must(A.rpc("save_gym", { p_group: groupId, p_category: "forca", p_name: "Ginásio de Aço", p_description: "x", p_emblem: "💪" }), "A edita o próprio ginásio");
  ok(again === gymA, "um ginásio por participante (RN001)");

  await expectError(A.rpc("start_competition", { p_group: groupId }), "ao menos 1 desafio", "competição não começa sem desafios");
  await expectError(B.rpc("start_competition", { p_group: groupId }), "criador", "só o criador inicia");

  console.log("\n▶ Desafios");
  const secret1 = await must(A.rpc("save_challenge", challenge(gymA, "individual", "50 flexões")), "A cria desafio individual 1");
  const secret2 = await must(A.rpc("save_challenge", challenge(gymA, "individual", "100 agachamentos")), "A cria desafio individual 2");
  await must(A.rpc("save_challenge", challenge(gymA, "individual", "Rascunho", { p_status: "draft" })), "A cria rascunho");
  const battleA = await must(A.rpc("save_challenge", challenge(gymA, "battle", "Queda de braço")), "A cria batalha");
  await expectError(B.rpc("save_challenge", challenge(gymA, "individual", "Invasor")), "líder", "B não cria desafio no ginásio de A");
  await expectError(A.rpc("save_challenge", challenge(gymA, "battle", "Sem regras", { p_rules: null })), "regras", "batalha exige regras");

  for (const [cl, gym] of [[B, gymB], [C, gymC]] as const) {
    await cl.rpc("save_challenge", challenge(gym, "individual", `Secreto de ${cl.name}`));
    await cl.rpc("save_challenge", challenge(gym, "battle", `Batalha de ${cl.name}`, { p_proof_type: "in_person" }));
  }

  console.log("\n▶ Sigilo dos desafios individuais (RN010)");
  const { data: seenByB } = await B.from("challenges").select("id,name,kind").eq("gym_id", gymA);
  ok(seenByB?.length === 1 && seenByB[0].id === battleA, "B vê apenas a batalha do ginásio de A");
  const { data: seenByA } = await A.from("challenges").select("id").eq("gym_id", gymA);
  ok(seenByA?.length === 4, "o líder vê todos os seus desafios");
  const avail = await must(B.rpc("gym_availability", { p_gym: gymA }), "B consulta disponibilidade");
  const secrets = (avail as { kind: string; active_count: number }[]).find((r) => r.kind === "individual");
  ok(secrets?.active_count === 2, "disponibilidade mostra contagem sem revelar conteúdo (rascunho não conta)");

  console.log("\n▶ Início da competição");
  await expectError(B.rpc("start_attempt", { p_gym: gymA, p_kind: "individual", p_battle: null }), "não está em andamento", "não se desafia antes do início");
  await must(A.rpc("start_competition", { p_group: groupId }), "A inicia a competição");
  await expectError(D.rpc("join_group", { p_code: g.invite_code }), "inválido", "convite encerrado após o início");
  await expectError(A.rpc("save_gym", { p_group: groupId, p_category: "coragem", p_name: "x", p_description: null, p_emblem: null }), "não pode ser alterada", "categoria travada após o início");
  await expectError(B.rpc("leave_group", { p_group: groupId }), "andamento", "não se sai com competição em andamento");

  console.log("\n▶ Sorteio e limite diário");
  await expectError(B.rpc("start_attempt", { p_gym: gymB, p_kind: "battle", p_battle: null }), "próprio", "não se desafia o próprio ginásio");
  const att1 = await must(B.rpc("start_attempt", { p_gym: gymA, p_kind: "individual", p_battle: null }), "B inicia desafio secreto");
  const { data: a1 } = await B.from("attempts").select("*, challenge:challenges(id,name,description,criteria)").eq("id", att1).single();
  ok(a1.challenge && [secret1, secret2].includes(a1.challenge.id), `desafio sorteado entre os ativos (rascunho fora, RN028) e revelado: "${a1.challenge?.name}"`);
  const { data: seenAfter } = await B.from("challenges").select("id").eq("gym_id", gymA).eq("kind", "individual");
  ok(seenAfter?.length === 1, "B vê só o desafio sorteado, não os outros");
  await expectError(B.rpc("start_attempt", { p_gym: gymC, p_kind: "battle", p_battle: (await C.from("challenges").select("id").eq("gym_id", gymC).eq("kind", "battle").single()).data!.id }), "hoje", "limite diário global (RN006/RN007)");
  const daily = await must(B.rpc("my_daily_status", { p_group: groupId }), "consulta status diário");
  ok((daily as { used_today: boolean }[])[0].used_today, "oportunidade do dia consumida");

  console.log("\n▶ Corrida: dois inícios simultâneos");
  const battleB = (await C.from("challenges").select("id").eq("gym_id", gymB).eq("kind", "battle").single()).data!.id;
  const race = await Promise.all([
    C.rpc("start_attempt", { p_gym: gymA, p_kind: "individual", p_battle: null }),
    C.rpc("start_attempt", { p_gym: gymB, p_kind: "battle", p_battle: battleB }),
  ]);
  ok(race.filter((r) => !r.error).length === 1, "apenas um dos inícios simultâneos é aceito");
  const cAttempt = race.find((r) => !r.error)!.data as string;

  console.log("\n▶ Comprovação");
  await expectError(B.rpc("submit_proof", { p_attempt: att1, p_note: "feito", p_paths: [] }), "imagem", "foto obrigatória quando exigida");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
  const path = `${groupId}/${att1}/prova.png`;
  await must(B.storage.from("proofs").upload(path, png, { contentType: "image/png" }), "B envia arquivo para o storage");
  await expectError(D.storage.from("proofs").upload(`${groupId}/${att1}/intruso.png`, png, { contentType: "image/png" }), "", "outro usuário não envia arquivo para a tentativa de B");
  const { error: badMime } = await B.storage.from("proofs").upload(`${groupId}/${att1}/x.exe`, Buffer.from("MZ"), { contentType: "application/x-msdownload" });
  ok(!!badMime, "tipo de arquivo não permitido é recusado");
  await must(B.rpc("submit_proof", { p_attempt: att1, p_note: "Feito no parque", p_paths: [path] }), "B envia a comprovação");
  const { data: proofsSeenByC } = await C.from("proofs").select("id").eq("attempt_id", att1);
  ok(proofsSeenByC?.length === 1, "membros do grupo veem a comprovação no feed");
  const { data: proofsSeenByD } = await D.from("proofs").select("id").eq("attempt_id", att1);
  ok(proofsSeenByD?.length === 0, "quem não é do grupo não vê a comprovação");
  const { data: signedD } = await D.storage.from("proofs").createSignedUrl(path, 60);
  ok(!signedD?.signedUrl, "quem não é do grupo não acessa o arquivo");
  const { data: signed } = await A.storage.from("proofs").createSignedUrl(path, 60);
  ok(!!signed?.signedUrl, "líder acessa o arquivo da comprovação");

  console.log("\n▶ Avaliação");
  await expectError(C.rpc("review_attempt", { p_attempt: att1, p_decision: "approve", p_reason: null }), "líder", "só o líder avalia (RN019)");
  await expectError(A.rpc("review_attempt", { p_attempt: att1, p_decision: "reject", p_reason: "" }), "motivo", "reprovação exige justificativa (RN021)");
  await must(A.rpc("review_attempt", { p_attempt: att1, p_decision: "approve", p_reason: null }), "A aprova a tentativa de B");
  const { data: badgesB } = await B.from("badges").select("*").eq("user_id", B.id);
  ok(badgesB?.length === 1, "B recebe a insígnia da Força");
  await expectError(A.rpc("save_challenge", { ...challenge(gymA, "individual", "editado"), p_id: a1.challenge.id }), "já foi utilizado", "desafio utilizado não pode ser editado (RN022)");
  await expectError(A.rpc("delete_challenge", { p_id: a1.challenge.id }), "já utilizados", "desafio utilizado não pode ser excluído (RN030)");

  console.log("\n▶ Dia seguinte (viagem no tempo)");
  sql(`update attempts set local_date = local_date - 1 where group_id = '${groupId}'`);
  await expectError(B.rpc("start_attempt", { p_gym: gymA, p_kind: "battle", p_battle: battleA }), "já conquistou", "não se desafia ginásio já conquistado (RN024)");
  const battleC = (await B.from("challenges").select("id").eq("gym_id", gymC).eq("kind", "battle").single()).data!.id;
  const att2 = await must(B.rpc("start_attempt", { p_gym: gymC, p_kind: "battle", p_battle: battleC }), "B inicia batalha no ginásio de C");
  await must(C.rpc("review_attempt", { p_attempt: att2, p_decision: "draw", p_reason: null }), "C registra empate");
  const { data: bBadges2 } = await B.from("badges").select("*").eq("user_id", B.id);
  ok(bBadges2?.length === 1, "empate não concede insígnia (RN025)");

  // C abandona a tentativa aberta dele
  await must(C.rpc("abandon_attempt", { p_attempt: cAttempt }), "C desiste da tentativa (fica registrada como abandonada)");

  sql(`update attempts set local_date = local_date - 1 where group_id = '${groupId}'`);
  const att3 = await must(B.rpc("start_attempt", { p_gym: gymC, p_kind: "battle", p_battle: battleC }), "B tenta de novo em outro dia");
  await must(C.rpc("review_attempt", { p_attempt: att3, p_decision: "win", p_reason: null }), "C confirma vitória de B (validação presencial)");

  console.log("\n▶ Campeão");
  const { data: g2 } = await A.from("groups").select("status, champion_id").eq("id", groupId).single();
  ok(g2?.status === "finished" && g2?.champion_id === B.id, "B é campeão e a competição foi encerrada (RN026)");
  const ranking = await must(A.rpc("group_ranking", { p_group: groupId }), "ranking");
  const r = ranking as { user_id: string; badges: number; total: number; is_champion: boolean }[];
  ok(r[0].user_id === B.id && r[0].is_champion && r[0].badges === 2 && r[0].total === 2, "ranking: B no topo com 2/2");
  await expectError(C.rpc("start_attempt", { p_gym: gymA, p_kind: "battle", p_battle: battleA }), "não está em andamento", "nada pode ser iniciado após o encerramento");
  const { data: notifs } = await B.from("notifications").select("type");
  ok(notifs?.some((n) => n.type === "champion"), "B recebe notificação de campeão");
  const { data: audit } = await A.from("audit_log").select("*");
  ok(!audit || audit.length === 0, "auditoria não é legível pelo cliente");
  const { data: feed } = await C.from("events").select("type").eq("group_id", groupId);
  ok(feed?.some((e) => e.type === "badge_earned"), "feed do grupo registra conquistas");

  console.log(`\n${passed} passaram, ${failed} falharam\n`);
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
