import { execSync } from "node:child_process";

/** Endereço e chaves do Supabase: variáveis de ambiente ou, na falta delas, a instância local em execução. */
function localStatus(): Record<string, string> {
  const out = execSync("npx supabase status -o env", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  return Object.fromEntries([...out.matchAll(/^(\w+)="?(.*?)"?$/gm)].map((m) => [m[1], m[2]]));
}

const { SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_KEY } = process.env;
const local = SUPABASE_URL && SUPABASE_ANON_KEY && SUPABASE_SERVICE_KEY ? {} : localStatus();

export const URL = SUPABASE_URL ?? local.API_URL;
export const ANON = SUPABASE_ANON_KEY ?? local.PUBLISHABLE_KEY;
export const SERVICE = SUPABASE_SERVICE_KEY ?? local.SECRET_KEY;
