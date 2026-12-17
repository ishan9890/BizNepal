import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** What a page shows when there's nothing to list: say why, then what to do next. */
export function EmptyState({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-line bg-white px-6 py-14 text-center">
      <Icon size={32} className="text-stone" aria-hidden="true" />
      <h2 className="mt-4 text-xl font-bold">{title}</h2>
      {children && <p className="mt-2 max-w-md text-stone">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
