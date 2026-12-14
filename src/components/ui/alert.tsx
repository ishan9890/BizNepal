import { CircleAlert, CircleCheck, Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

const styles = {
  success: { box: "border-forest/30 bg-sage text-forest", Icon: CircleCheck },
  error: { box: "border-terracotta-deep/40 bg-[#f8e6de] text-terracotta-deep", Icon: CircleAlert },
  info: { box: "border-line bg-white text-charcoal", Icon: Info },
};

/** role="alert" / "status" makes screen readers announce the message when it appears. */
export function Alert({ tone = "info", children, className }: { tone?: keyof typeof styles; children: ReactNode; className?: string }) {
  const { box, Icon } = styles[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex gap-3 rounded-control border p-3 text-sm", box, className)}>
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
