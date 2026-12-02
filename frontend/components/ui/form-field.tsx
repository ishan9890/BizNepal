import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const controlStyles =
  "mt-1.5 h-11 w-full rounded-control border bg-white px-3 text-sm text-charcoal placeholder:text-muted";

function Message({ id, error, hint }: { id: string; error?: string | null; hint?: string }) {
  if (error) {
    return (
      <p id={id} className="mt-1.5 text-sm text-terracotta-deep">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="mt-1.5 text-sm text-muted">
        {hint}
      </p>
    );
  }
  return null;
}

type FieldProps = Omit<ComponentProps<"input">, "name"> & {
  name: string;
  label: string;
  error?: string | null;
  hint?: string;
};

export function FormField({ name, label, error, hint, className, ...props }: FieldProps) {
  const messageId = `${name}-message`;
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-charcoal">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        className={cn(controlStyles, error ? "border-terracotta-deep" : "border-grey", className)}
        {...props}
      />
      <Message id={messageId} error={error} hint={hint} />
    </div>
  );
}

type Option = { value: string; label: string };

type SelectProps = Omit<ComponentProps<"select">, "name"> & {
  name: string;
  label: string;
  options: readonly Option[];
  error?: string | null;
};

export function SelectField({ name, label, options, error, className, ...props }: SelectProps) {
  const messageId = `${name}-message`;
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-charcoal">
        {label}
      </label>
      <select
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? messageId : undefined}
        className={cn(controlStyles, error ? "border-terracotta-deep" : "border-grey", className)}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Message id={messageId} error={error} />
    </div>
  );
}