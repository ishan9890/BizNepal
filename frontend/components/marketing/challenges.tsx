import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

const CHALLENGES = [
  {
    title: "Records scattered across notebooks and chats",
    text: "Sales, stock and expenses live in different places, so a simple question like how last month went takes hours to answer.",
  },
  {
    title: "Stock that runs out, or sits unsold",
    text: "Without a view of demand and supplier lead times, reordering is guesswork, and guesses tie up cash.",
  },
  {
    title: "Decisions made on instinct alone",
    text: "Experience matters, but it is easier to trust when seasonal patterns and customer behaviour are laid out in front of you.",
  },
];

export function Challenges() {
  return (
    <section className="border-b border-line py-16 lg:py-20">
      <Container>
        <SectionHeading eyebrow="01 · The problem" title="Running a shop is hard enough without flying blind" />
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {CHALLENGES.map((item, index) => (
            <li key={item.title} className="border-t border-forest pt-4">
              <span className="font-heading text-sm font-bold tabular-nums text-terracotta-deep">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2 text-lg font-bold text-forest">{item.title}</h3>
              <p className="mt-2 text-sm text-muted">{item.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}