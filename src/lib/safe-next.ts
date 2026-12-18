/** Aceita só caminhos internos. Navegadores tratam "\" como "/", então "/\site.com" também sairia do app. */
export function safeNext(next: unknown): string {
  return typeof next === "string" && /^\/(?![/\\])[^\\\x00-\x1f]*$/.test(next) ? next : "/";
}
