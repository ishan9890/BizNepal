import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

const STEPS = [
  { title: "Set up your business", text: "Choose your industry, location and fiscal-year settings." },
  { title: "Add your data", text: "Record sales as you go, or import past records from CSV or Excel." },
  { title: "Review what happened", text: "See revenue, profit, stock and customer patterns from your own records." },
  { title: "Plan what's next", text: "Use forecasts and reorder suggestions, with their limits clearly shown." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 lg:py-20">
      <Container>
        <SectionHeading eyebrow="05 · How it works" title="From records to decisions in four steps" />
        <ol className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <span className="font-heading text-4xl font-extrabold tabular-nums text-sage">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2 text-base font-bold text-forest">{step.title}</h3>
              <p className="mt-1 text-sm text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}