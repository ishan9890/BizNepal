import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

const tones = {
  sale: "bg-dhaka text-white",
  highlight: "bg-marigold text-ink",
  neutral: "bg-mist text-forest",
  warning: "bg-marigold-soft text-ink",
  muted: "bg-ink/80 text-white",
};

export function Badge({ tone = "neutral", children, className }: { tone?: keyof typeof tones; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-pill px-2.5 py-0.5 text-xs font-semibold", tones[tone], className)}>
      {children}
    </span>
  );
}
