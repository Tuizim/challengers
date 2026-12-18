import { Link } from "@/components/link";
import { Brand } from "@/components/ui";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-10">
      <Link href="/" className="mb-8 flex flex-col items-center gap-3 text-center">
        <Brand size="lg" />
        <span className="text-[15px] text-mist">Uma liga de desafios entre amigos.</span>
      </Link>
      <div className="card p-5">{children}</div>
    </main>
  );
}
