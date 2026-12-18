import { Link } from "@/components/link";
export default function NotFound() {
  return (
    <main className="mx-auto max-w-md px-5 py-24 text-center">
      <h1 className="text-2xl font-semibold">Não encontramos essa página</h1>
      <p className="mt-1 text-sm text-mist">Esta página não existe ou você não tem acesso a ela.</p>
      <Link href="/" className="btn-primary mt-6">Voltar ao início</Link>
    </main>
  );
}
