import { Challenges } from "@/components/marketing/challenges";
import { Features } from "@/components/marketing/features";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Industries } from "@/components/marketing/industries";
import { Intelligence } from "@/components/marketing/intelligence";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Challenges />
      <Features />
      <Intelligence />
      <Industries />
      <HowItWorks />
    </>
  );
}