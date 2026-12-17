import { Container } from "@/components/ui/container";

/** Help and policy pages share one calm, readable column. */
export default function InfoLayout({ children }: { children: React.ReactNode }) {
  return <Container className="py-12 lg:py-16">{children}</Container>;
}
