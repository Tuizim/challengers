import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Páginas dinâmicas por usuário, sem ISR: não é preciso cache incremental (R2/KV).
export default defineCloudflareConfig();
