import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** Keeps content to a readable width with consistent side padding at every screen size. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)} {...props} />;
}
