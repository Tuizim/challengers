import { AppHeader } from "@/components/app-header";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-5">{children}</main>
    </>
  );
}
