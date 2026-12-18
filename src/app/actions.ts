"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAvatar } from "@/lib/avatars";
import { safeNext } from "@/lib/safe-next";
import { createClient } from "@/lib/supabase/server";
import type { Category, ChallengeKind, ChallengeStatus, ProofType } from "@/lib/game";

export type ActionState = { error?: string; ok?: string } | undefined;

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};
const opt = (fd: FormData, k: string) => str(fd, k) || undefined;
const fail = (e: { message: string } | null): ActionState | null => (e ? { error: friendly(e.message) } : null);

function friendly(msg: string) {
  if (/Invalid login credentials/i.test(msg)) return "E-mail ou senha incorretos.";
  if (/Email not confirmed/i.test(msg)) return "Confirme seu e-mail antes de entrar (verifique sua caixa de entrada).";
  if (/User already registered/i.test(msg)) return "Este e-mail já está cadastrado.";
  if (/Password should be at least/i.test(msg)) return "A senha deve ter pelo menos 6 caracteres.";
  if (/rate limit/i.test(msg)) return "Muitas tentativas. Aguarde um pouco e tente novamente.";
  return msg;
}

async function origin() {
  const h = await headers();
  return h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}

// ---------------------------------------------------------------- Autenticação
export async function signIn(_: ActionState, fd: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: str(fd, "email"), password: str(fd, "password") });
  if (error) return { error: friendly(error.message) };
  redirect(safeNext(str(fd, "next") || "/"));
}

export async function signUp(_: ActionState, fd: FormData): Promise<ActionState> {
  if (str(fd, "password") !== str(fd, "confirm")) return { error: "As senhas não conferem." };
  const supabase = await createClient();
  const next = safeNext(str(fd, "next") || "/");
  const { data, error } = await supabase.auth.signUp({
    email: str(fd, "email"),
    password: str(fd, "password"),
    options: {
      emailRedirectTo: `${await origin()}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) return { error: friendly(error.message) };
  if (data.session) redirect(next);
  return { ok: "Conta criada! Enviamos um link de confirmação para o seu e-mail." };
}

export async function forgotPassword(_: ActionState, fd: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(str(fd, "email"), {
    redirectTo: `${await origin()}/auth/callback?next=/reset-password`,
  });
  if (error) return { error: friendly(error.message) };
  return { ok: "Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha." };
}

export async function resetPassword(_: ActionState, fd: FormData): Promise<ActionState> {
  if (str(fd, "password") !== str(fd, "confirm")) return { error: "As senhas não conferem." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: str(fd, "password") });
  if (error) return { error: friendly(error.message) };
  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

async function saveProfile(fd: FormData): Promise<ActionState> {
  const name = str(fd, "name");
  const avatar = str(fd, "avatar");
  if (name.length < 2) return { error: "Informe seu nome (mínimo 2 caracteres)." };
  if (!isAvatar(avatar)) return { error: "Escolha um dos avatares disponíveis." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_profile", { p_display_name: name, p_avatar: avatar });
  if (error) return fail(error)!;
  revalidatePath("/", "layout");
}

export async function updateProfile(_: ActionState, fd: FormData): Promise<ActionState> {
  return (await saveProfile(fd)) ?? { ok: "Perfil atualizado." };
}

export async function completeProfile(_: ActionState, fd: FormData): Promise<ActionState> {
  const failed = await saveProfile(fd);
  if (failed) return failed;
  redirect(safeNext(str(fd, "next")));
}

// ---------------------------------------------------------------- Grupos
export async function createGroup(_: ActionState, fd: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_group", {
    p_name: str(fd, "name"),
    p_description: opt(fd, "description"),
    p_emblem: opt(fd, "emblem"),
    p_timezone: opt(fd, "timezone"),
    p_min_participants: Number(str(fd, "min") || 3),
  });
  if (error) return fail(error)!;
  redirect(`/g/${data}`);
}

export async function joinGroup(_: ActionState, fd: FormData): Promise<ActionState> {
  const code = str(fd, "code").replace(/.*\/join\//, "");
  if (!code) return { error: "Informe o código do convite." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("join_group", { p_code: code });
  if (error) return fail(error)!;
  redirect(`/g/${data}`);
}

export async function groupAdmin(_: ActionState, fd: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const group = str(fd, "group");
  const op = str(fd, "op");
  let res: { error: { message: string } | null };
  switch (op) {
    case "regenerate":
      res = await supabase.rpc("regenerate_invite", { p_group: group });
      break;
    case "revoke":
      res = await supabase.rpc("revoke_invite", { p_group: group });
      break;
    case "remove":
      res = await supabase.rpc("remove_member", { p_group: group, p_user: str(fd, "user") });
      break;
    case "start":
      res = await supabase.rpc("start_competition", { p_group: group });
      break;
    case "leave":
      res = await supabase.rpc("leave_group", { p_group: group });
      if (!res.error) redirect("/");
      break;
    default:
      return { error: "Operação inválida" };
  }
  if (res.error) return fail(res.error)!;
  revalidatePath(`/g/${group}`, "layout");
  const okMsg: Record<string, string> = {
    regenerate: "Novo convite gerado.",
    revoke: "Convite revogado.",
    remove: "Participante removido.",
    start: "A competição começou! Boa sorte a todos.",
  };
  return { ok: okMsg[op] };
}

// ---------------------------------------------------------------- Ginásio e desafios
export async function saveGym(_: ActionState, fd: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const group = str(fd, "group");
  if (!fd.get("category")) return { error: "Escolha uma categoria." };
  const { error } = await supabase.rpc("save_gym", {
    p_group: group,
    p_category: str(fd, "category") as Category,
    p_name: str(fd, "name"),
    p_description: opt(fd, "description"),
    p_emblem: opt(fd, "emblem"),
  });
  if (error) return fail(error)!;
  revalidatePath(`/g/${group}`, "layout");
  return { ok: "Ginásio salvo." };
}

export async function saveChallenge(_: ActionState, fd: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const group = str(fd, "group");
  const { error } = await supabase.rpc("save_challenge", {
    p_id: opt(fd, "id"),
    p_gym: str(fd, "gym"),
    p_kind: str(fd, "kind") as ChallengeKind,
    p_name: str(fd, "name"),
    p_description: str(fd, "description"),
    p_proof_type: str(fd, "proof_type") as ProofType,
    p_criteria: str(fd, "criteria"),
    p_rules: opt(fd, "rules"),
    p_victory_criteria: opt(fd, "victory_criteria"),
    p_conditions: opt(fd, "conditions"),
    p_status: (str(fd, "status") || "draft") as ChallengeStatus,
  });
  if (error) return fail(error)!;
  revalidatePath(`/g/${group}`, "layout");
  redirect(`/g/${group}/leader`);
}

export async function challengeAdmin(_: ActionState, fd: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const group = str(fd, "group");
  const id = str(fd, "id");
  const op = str(fd, "op");
  const res =
    op === "delete"
      ? await supabase.rpc("delete_challenge", { p_id: id })
      : await supabase.rpc("set_challenge_status", { p_id: id, p_status: op as ChallengeStatus });
  if (res.error) return fail(res.error)!;
  revalidatePath(`/g/${group}`, "layout");
  if (op === "delete") redirect(`/g/${group}/leader`);
  return { ok: op === "active" ? "Desafio ativo." : "Desafio pausado." };
}

// ---------------------------------------------------------------- Tentativas
export async function startAttempt(_: ActionState, fd: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const group = str(fd, "group");
  const { data, error } = await supabase.rpc("start_attempt", {
    p_gym: str(fd, "gym"),
    p_kind: str(fd, "kind") as ChallengeKind,
    p_battle: opt(fd, "battle"),
  });
  if (error) return fail(error)!;
  revalidatePath(`/g/${group}`, "layout");
  redirect(`/g/${group}/attempts/${data}?new=1`);
}

export async function submitProof(group: string, attempt: string, note: string, paths: string[]): Promise<ActionState> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_proof", { p_attempt: attempt, p_note: note || undefined, p_paths: paths });
  if (error) return fail(error)!;
  revalidatePath(`/g/${group}`, "layout");
  return { ok: "Comprovação enviada! Aguarde a avaliação do líder." };
}

export async function abandonAttempt(_: ActionState, fd: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const group = str(fd, "group");
  const { error } = await supabase.rpc("abandon_attempt", { p_attempt: str(fd, "attempt") });
  if (error) return fail(error)!;
  revalidatePath(`/g/${group}`, "layout");
  return { ok: "Tentativa registrada como abandonada." };
}

export async function reviewAttempt(_: ActionState, fd: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const group = str(fd, "group");
  const { error } = await supabase.rpc("review_attempt", {
    p_attempt: str(fd, "attempt"),
    p_decision: str(fd, "decision"),
    p_reason: opt(fd, "reason"),
  });
  if (error) return fail(error)!;
  revalidatePath(`/g/${group}`, "layout");
  revalidatePath("/notifications");
  return { ok: "Avaliação registrada." };
}

// ---------------------------------------------------------------- Notificações
export async function markAllRead() {
  const supabase = await createClient();
  await supabase.rpc("mark_notifications_read", {});
  revalidatePath("/", "layout");
}

// ---------------------------------------------------------------- Feed social
type PostRef = { attempt: string } | { event: number };
const refArgs = (r: PostRef) => ("attempt" in r ? { p_attempt: r.attempt } : { p_event: r.event });

export async function toggleLike(ref: PostRef): Promise<{ liked?: boolean; error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("toggle_like", refArgs(ref));
  if (error) return { error: error.message };
  return { liked: data };
}

export async function addComment(attemptId: string, body: string): Promise<{ id?: string; error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("add_comment", { p_attempt: attemptId, p_body: body });
  if (error) return { error: error.message };
  return { id: data };
}

export async function deleteComment(id: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_comment", { p_id: id });
  return error ? { error: error.message } : {};
}
