import { Link } from "@/components/link";
export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="mt-2 font-semibold">Não encontrado</p>
      <p className="text-sm text-mist">Este conteúdo não existe ou você não tem acesso.</p>
      <Link href="/" className="btn-secondary mt-4">Voltar ao início</Link>
    </div>
  );
}
