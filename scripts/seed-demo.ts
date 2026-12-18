/**
 * Popula o Supabase local com uma liga de demonstração já em andamento.
 * Uso: npm run db:reset && npm run seed:demo
 * Contas: arthur@demo.local, bia@demo.local, caio@demo.local, duda@demo.local — senha: challengers
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ANON, SERVICE, URL } from "./local-supabase";

const admin = createClient(URL, SERVICE, { auth: { persistSession: false } });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function check<T>(p: PromiseLike<{ data: T; error: any }>): Promise<NonNullable<T>> {
  const { data, error } = await p;
  if (error) throw new Error(error.message);
  return data as NonNullable<T>;
}

async function user(name: string, avatar: string) {
  const email = `${name.toLowerCase()}@demo.local`;
  await admin.auth.admin.createUser({ email, password: "challengers", email_confirm: true, user_metadata: { display_name: name } });
  const c = createClient(URL, ANON, { auth: { persistSession: false } });
  const { error } = await c.auth.signInWithPassword({ email, password: "challengers" });
  if (error) throw error;
  await check(c.rpc("update_profile", { p_display_name: name, p_avatar: avatar }));
  return c;
}

const ch = (gym: string, kind: "individual" | "battle", name: string, description: string, criteria: string, extra: object = {}) => ({
  p_gym: gym, p_kind: kind, p_name: name, p_description: description, p_criteria: criteria,
  p_proof_type: "video" as const, p_status: "active" as const, ...extra,
});

async function main() {
  const arthur = await user("Arthur", "guerreiro");
  const bia = await user("Bia", "raposa");
  const caio = await user("Caio", "mago");
  const duda = await user("Duda", "arqueira");

  const group = await check(arthur.rpc("create_group", { p_name: "Liga dos Amigos", p_description: "Quem será o primeiro a juntar todas as insígnias?", p_emblem: "⚔️" }));
  const { invite_code } = await check(arthur.from("groups").select("invite_code").eq("id", group).single());
  for (const c of [bia, caio, duda]) await check(c.rpc("join_group", { p_code: invite_code }));

  const gA = await check(arthur.rpc("save_gym", { p_group: group, p_category: "forca", p_name: "Arena de Ferro", p_description: "Só os fortes saem com a insígnia.", p_emblem: "💪" }));
  const gB = await check(bia.rpc("save_gym", { p_group: group, p_category: "precisao", p_name: "Quadra Certeira", p_description: "Mira, calma e repetição.", p_emblem: "🏀" }));
  const gC = await check(caio.rpc("save_gym", { p_group: group, p_category: "intelecto", p_name: "Biblioteca Arcana", p_description: "Conhecimento é poder.", p_emblem: "🧠" }));
  const gD = await check(duda.rpc("save_gym", { p_group: group, p_category: "estrategia", p_name: "Torre do Xadrez", p_description: "Pense três lances à frente.", p_emblem: "♟️" }));

  const seeds = [
    [arthur, [
      ch(gA, "individual", "50 flexões", "Faça 50 flexões em no máximo 2 séries.", "- 50 repetições completas\n- Peito próximo ao chão\n- Vídeo contínuo"),
      ch(gA, "individual", "Prancha de 2 minutos", "Segure a prancha abdominal por 2 minutos.", "- Corpo alinhado\n- Cronômetro visível no vídeo"),
      ch(gA, "individual", "100 agachamentos", "100 agachamentos livres em até 10 minutos.", "- Coxa paralela ao chão\n- Vídeo contínuo"),
      ch(gA, "individual", "Barra fixa x10", "10 barras fixas seguidas.", "- Queixo acima da barra\n- Sem balanço"),
      ch(gA, "battle", "Queda de braço", "Melhor de 3 na queda de braço contra o líder.", "Resultado confirmado pelo líder", { p_rules: "Cotovelos apoiados na mesa, mão livre fora da mesa. Melhor de 3.", p_victory_criteria: "Vence quem ganhar 2 rodadas.", p_proof_type: "in_person" }),
    ]],
    [bia, [
      ch(gB, "individual", "7 de 10 lances livres", "Acerte 7 de 10 lances livres.", "- Linha oficial de lance livre\n- Vídeo mostrando todos os arremessos"),
      ch(gB, "individual", "Strike no boliche", "Faça um strike em até 3 jogadas.", "- Vídeo da jogada"),
      ch(gB, "battle", "Duelo de lances livres", "10 arremessos para cada um.", "Placar registrado pelo líder", { p_rules: "Cada participante realiza 10 arremessos alternados.", p_victory_criteria: "Vence quem acertar mais.", p_proof_type: "in_person", p_conditions: "Quadra do bairro, fins de semana" }),
    ]],
    [caio, [
      ch(gC, "individual", "Quiz relâmpago", "Responda 10 perguntas de conhecimentos gerais em 5 minutos (enviadas pelo líder).", "- Mínimo de 8 acertos\n- Print do resultado", { p_proof_type: "screenshot" }),
      ch(gC, "individual", "Enigma da esfinge", "Resolva o enigma enviado pelo líder em até 24h.", "- Resposta correta com explicação", { p_proof_type: "screenshot" }),
      ch(gC, "battle", "Duelo de conhecimentos", "Ambos respondem às mesmas 15 perguntas.", "Pontuação conferida pelo líder", { p_rules: "15 perguntas, 30 segundos cada, sem consulta.", p_victory_criteria: "Maior pontuação vence.", p_proof_type: "in_person" }),
    ]],
    [duda, [
      ch(gD, "individual", "Puzzle de xadrez", "Resolva 5 puzzles nível 1500+ no Lichess.", "- Print com os 5 puzzles resolvidos", { p_proof_type: "screenshot" }),
      ch(gD, "battle", "Partida de xadrez", "Uma partida de xadrez contra a líder.", "Resultado da partida", { p_rules: "Partida rápida 10+5, presencial ou online.", p_victory_criteria: "Vencer a líder. Empate não concede a insígnia.", p_proof_type: "screenshot" }),
    ]],
  ] as const;
  for (const [client, list] of seeds) for (const c of list) await check(client.rpc("save_challenge", c));

  await check(arthur.rpc("start_competition", { p_group: group }));

  // Um pouco de história: Bia vence a batalha de Caio
  const battle = await check(bia.from("challenges").select("id").eq("gym_id", gC).eq("kind", "battle").single());
  const att = await check(bia.rpc("start_attempt", { p_gym: gC, p_kind: "battle", p_battle: battle.id }));
  await check(caio.rpc("review_attempt", { p_attempt: att, p_decision: "win", p_reason: "Ganhou por 12 a 9!" }));

  // Posts com fotos no feed
  const post = async (client: SupabaseClient, gym: string, files: string[], note: string) => {
    const attempt = await check(client.rpc("start_attempt", { p_gym: gym, p_kind: "individual" }));
    const paths: string[] = [];
    for (const f of files) {
      const path = `${group}/${attempt}/${f}`;
      const { error } = await client.storage.from("proofs").upload(path, readFileSync(join(import.meta.dirname, "demo-media", f)), { contentType: "image/jpeg" });
      if (error) throw error;
      paths.push(path);
    }
    await check(client.rpc("submit_proof", { p_attempt: attempt, p_note: note, p_paths: paths }));
    return attempt as string;
  };
  const caioPuzzle = await post(caio, gD, ["puzzle-1.jpg", "puzzle-2.jpg"], "Os 5 de primeira. O terceiro quase me pegou.");
  await check(duda.rpc("review_attempt", { p_attempt: caioPuzzle, p_decision: "approve", p_reason: "Limpo! Insígnia merecida." }));
  const arthurQuiz = await post(arthur, gC, ["quiz.jpg"], "9 de 10, errei só a de geografia.");

  // Reações
  for (const c of [arthur, bia, duda]) await check(c.rpc("toggle_like", { p_attempt: caioPuzzle }));
  await check(bia.rpc("add_comment", { p_attempt: caioPuzzle, p_body: "O terceiro puzzle era maldade" }));
  await check(arthur.rpc("add_comment", { p_attempt: caioPuzzle, p_body: "Mandou bem demais" }));
  await check(caio.rpc("add_comment", { p_attempt: caioPuzzle, p_body: "Valeu! Próximo alvo: Arena de Ferro" }));
  await check(bia.rpc("toggle_like", { p_attempt: arthurQuiz }));
  await check(duda.rpc("add_comment", { p_attempt: arthurQuiz, p_body: "Geografia é a kryptonita do Arthur" }));
  await check(arthur.rpc("toggle_like", { p_attempt: att }));

  console.log(`Liga de demonstração criada. Convite: ${invite_code}`);
  console.log("Contas: arthur|bia|caio|duda @demo.local — senha: challengers");
  void gB; void gD;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
