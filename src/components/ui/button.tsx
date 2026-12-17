import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "light";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap " +
  "transition-[background-color,border-color,color,transform] duration-150 active:translate-y-px " +
  "disabled:cursor-not-allowed disabled:opacity-60 disabled:active:translate-y-0";
const variants: Record<Variant, string> = {
  primary: "bg-forest text-white hover:bg-forest-soft",
  secondary: "border border-line bg-white text-forest hover:border-forest",
  ghost: "text-forest hover:bg-mist",
  danger: "border border-dhaka text-dhaka hover:bg-dhaka hover:text-white",
  light: "bg-white text-forest hover:bg-mist", // on dark backgrounds
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-[0.95rem]",
  lg: "h-12 px-6 text-base",
};

type Style = { variant?: Variant; size?: Size };

export function buttonClasses({ variant = "primary", size = "md" }: Style = {}, extra?: string) {
  return cn(base, variants[variant], sizes[size], extra);
}

export function Button({ variant, size, className, ...props }: ComponentProps<"button"> & Style) {
  return <button className={buttonClasses({ variant, size }, className)} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & Style) {
  return <Link className={buttonClasses({ variant, size }, className)} {...props} />;
}
