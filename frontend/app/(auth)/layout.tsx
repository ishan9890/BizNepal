import { Logo } from "@/components/marketing/logo";

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="flex min-h-screen flex-col items-center px-4 py-10">
      <Logo />
      <div className="mt-10 w-full max-w-md rounded-card border border-line bg-white p-6 sm:p-8">
        {children}
      </div>
    </main>
  );
}