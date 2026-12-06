import { Logo } from "@/components/marketing/logo";
import { Container } from "@/components/ui/container";
import { LogoutButton } from "@/features/auth/logout-button";
export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header className="border-b border-line bg-ivory">
        <Container className="flex h-16 items-center justify-between">
          <Logo />
          <LogoutButton />
        </Container>
      </header>
      <main>{children}</main>
    </>
  );
}