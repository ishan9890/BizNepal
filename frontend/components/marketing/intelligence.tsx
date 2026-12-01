import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

const MODELS = [
  {
    name: "Sales forecasting",
    detail:
      "Seven, 30 and 90-day revenue forecasts with prediction intervals, compared against a seasonal baseline using MAE, WAPE and MASE.",
  },
  {
    name: "Customer segmentation",
    detail:
      "RFM analysis with clustering. Segment names are assigned only after the cluster characteristics have been inspected.",
  },
  {
    name: "Demand and stockout risk",
    detail:
      "Product-level demand estimates combined with stock levels and supplier lead times to suggest reorder quantities. Estimates, never guaranteed demand.",
  },
  {
    name: "Product recommendations",
    detail:
      "Frequently-bought-together rules and item-based suggestions, with a popularity fallback when history is thin.",
  },
];

export function Intelligence() {
  return (
    <section id="intelligence" className="border-b border-line py-16 lg:py-20">
      <Container className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading eyebrow="03 · Intelligence" title="Predictions you can check, not just trust">
            Each model is trained and tested on held-out data, and compared with a simple baseline
            before it is shown to anyone.
          </SectionHeading>
          <p className="mt-6 rounded-card border border-line bg-sage/50 p-4 text-sm text-charcoal">
            <strong className="font-bold">Status: in development.</strong> Models are being built
            and evaluated on public retail datasets first. None has yet been validated on Nepali
            businesses.
          </p>
        </div>
        <ul className="lg:col-span-8">
          {MODELS.map((model) => (
            <li key={model.name} className="grid gap-2 border-t border-forest py-5 sm:grid-cols-3">
              <h3 className="text-base font-bold text-forest">{model.name}</h3>
              <p className="text-sm text-muted sm:col-span-2">{model.detail}</p>
            </li>
          ))}
          <li className="grid gap-2 border-y border-forest py-5 sm:grid-cols-3">
            <h3 className="text-base font-bold text-forest">Explained predictions</h3>
            <p className="text-sm text-muted sm:col-span-2">
              Where it applies, you will see which factors pushed a prediction up or down. These
              are associations in the data, not proof of cause.
            </p>
          </li>
        </ul>
      </Container>
    </section>
  );
}