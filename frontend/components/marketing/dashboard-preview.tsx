import { formatNPR } from "@/lib/format";

/*
 * ILLUSTRATIVE SAMPLE DATA for the landing page only.
 * These are not real business figures, and the preview says so on screen.
 */
const HISTORY = [62, 58, 71, 66, 74, 69, 81, 77, 73, 85, 90, 84, 88, 95, 92, 87, 99, 104, 98, 107];
const FORECAST = [107, 111, 109, 115, 118, 114, 121]; // first point joins the last actual value
const BAND_WIDENING = 1.8; // sample prediction interval grows with distance

const KPIS = [
  { label: "Revenue", value: formatNPR(482000) },
  { label: "Transactions", value: "1,264" },
  { label: "Gross profit", value: formatNPR(118000) },
  { label: "Avg. transaction", value: formatNPR(381) },
];

const LOW_STOCK = [
  { product: "Basmati rice 25 kg", stock: 14, days: 4 },
  { product: "Cooking oil 5 L", stock: 9, days: 3 },
  { product: "Tea 500 g", stock: 22, days: 8 },
];

// Chart geometry
const W = 560;
const H = 180;
const PAD = 10;
const all = [...HISTORY, ...FORECAST];
const min = Math.min(...all) - 12;
const max = Math.max(...all) + 12;
const pointCount = HISTORY.length + FORECAST.length - 1;

const x = (i: number) => PAD + (i * (W - 2 * PAD)) / (pointCount - 1);
const y = (v: number) => H - PAD - ((v - min) / (max - min)) * (H - 2 * PAD);

function linePath(values: number[], offset: number): string {
  return values
    .map((v, i) => `${i === 0 ? "M" : "L"}${x(i + offset).toFixed(1)},${y(v).toFixed(1)}`)
    .join(" ");
}

const forecastOffset = HISTORY.length - 1;
const upper = FORECAST.map((v, i) => `${x(i + forecastOffset).toFixed(1)},${y(v + i * BAND_WIDENING).toFixed(1)}`);
const lower = FORECAST.map((v, i) => `${x(i + forecastOffset).toFixed(1)},${y(v - i * BAND_WIDENING).toFixed(1)}`)
  .reverse();
const bandPath = `M${upper.join(" L")} L${lower.join(" L")} Z`;

export function DashboardPreview() {
  return (
    <figure className="overflow-hidden rounded-card border border-line bg-white">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <span className="font-heading text-sm font-bold text-forest">Overview</span>
        <span className="rounded-control bg-sage px-2 py-0.5 text-xs font-medium text-forest">
          Sample data
        </span>
      </div>

      <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
        {KPIS.map((kpi) => (
          <div key={kpi.label} className="bg-white p-4">
            <p className="text-xs text-muted">{kpi.label}</p>
            <p className="mt-1 font-heading text-lg font-bold tabular-nums text-forest">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="border-t border-line p-4">
        <p className="text-xs font-medium text-charcoal">Daily revenue: 20 days actual, 7 days forecast</p>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Sample chart: 20 days of actual daily revenue followed by a 7-day forecast with a widening prediction interval"
          className="mt-3 h-auto w-full"
        >
          {[0.25, 0.5, 0.75].map((t) => (
            <line
              key={t}
              x1={PAD}
              x2={W - PAD}
              y1={PAD + t * (H - 2 * PAD)}
              y2={PAD + t * (H - 2 * PAD)}
              className="stroke-line"
              strokeWidth={1}
            />
          ))}
          <path d={bandPath} className="fill-sage" opacity={0.8} />
          <path d={linePath(HISTORY, 0)} className="fill-none stroke-forest" strokeWidth={2} />
          <path
            d={linePath(FORECAST, forecastOffset)}
            className="fill-none stroke-terracotta"
            strokeWidth={2}
            strokeDasharray="5 4"
          />
        </svg>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
          <li className="flex items-center gap-2">
            <span className="h-0.5 w-5 bg-forest" aria-hidden="true" /> Actual
          </li>
          <li className="flex items-center gap-2">
            <span className="h-0.5 w-5 border-t-2 border-dashed border-terracotta" aria-hidden="true" />
            Forecast
          </li>
          <li className="flex items-center gap-2">
            <span className="h-3 w-5 bg-sage" aria-hidden="true" /> Prediction interval
          </li>
        </ul>
      </div>

      <div className="border-t border-line p-4">
        <p className="text-xs font-medium text-charcoal">Low-stock alerts</p>
        <table className="mt-2 w-full text-left text-sm">
          <thead>
            <tr className="text-xs text-muted">
              <th className="py-1 font-medium">Product</th>
              <th className="py-1 text-right font-medium">In stock</th>
              <th className="py-1 text-right font-medium">Est. days left</th>
            </tr>
          </thead>
          <tbody>
            {LOW_STOCK.map((row) => (
              <tr key={row.product} className="border-t border-line">
                <td className="py-1.5">{row.product}</td>
                <td className="py-1.5 text-right tabular-nums">{row.stock}</td>
                <td className="py-1.5 text-right tabular-nums">{row.days}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <figcaption className="border-t border-line bg-ivory px-4 py-2 text-xs text-muted">
        Illustrative sample data. Not real business figures.
      </figcaption>
    </figure>
  );
}