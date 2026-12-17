import { RotateCcw, Truck, Wallet } from "lucide-react";

const PROMISES = [
  { icon: Truck, title: "Delivery across Nepal", text: "2 to 3 days inside the Kathmandu valley, 4 to 7 days everywhere else." },
  { icon: Wallet, title: "Pay the way you like", text: "Khalti, eSewa, or cash when your parcel arrives." },
  { icon: RotateCcw, title: "Easy returns", text: "Send back unused items within 7 days of delivery." },
];

export function Promises() {
  return (
    <ul className="grid gap-6 rounded-card bg-mist p-6 sm:grid-cols-3 sm:p-8">
      {PROMISES.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex gap-4">
          <Icon size={24} strokeWidth={1.5} className="mt-0.5 shrink-0 text-forest" aria-hidden="true" />
          <div>
            <h3 className="font-sans text-base font-semibold text-ink">{title}</h3>
            <p className="mt-1 text-sm text-stone">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
