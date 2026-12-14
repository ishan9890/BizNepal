import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

type Props = ComponentProps<"input"> & {
  label: string;
  error?: string;
  hint?: string;
};

/**
 * Label + input + hint + error, wired up for screen readers:
 * - <label htmlFor> ties the label to the input
 * - aria-invalid marks the field as wrong
 * - aria-describedby makes screen readers read the error and hint aloud
 */
export function FormField({ label, error, hint, id, name, className, ...input }: Props) {
  const fieldId = id ?? name;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={fieldId} className="text-sm font-semibold text-charcoal">
        {label}
      </label>
      <input
        id={fieldId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={[error && errorId, hint && hintId].filter(Boolean).join(" ") || undefined}
        className={cn(
          "h-11 rounded-control border bg-white px-3 text-base text-charcoal placeholder:text-muted/70",
          "focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20",
          error ? "border-terracotta-deep" : "border-line",
        )}
        {...input}
      />
      {hint && !error && (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-terracotta-deep">
          {error}
        </p>
      )}
    </div>
  );
}
