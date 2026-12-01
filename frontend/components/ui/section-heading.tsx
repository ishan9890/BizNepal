import type { ReactNode } from "react";

type Props = { eyebrow: string; title: string; children?: ReactNode };

export function SectionHeading({ eyebrow, title, children }: Props) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta-deep">
        {eyebrow}
      </p>
      <h2 className="mt-3 max-w-2xl text-3xl font-bold text-forest sm:text-4xl">{title}</h2>
      {children ? <p className="mt-4 max-w-2xl text-muted">{children}</p> : null}
    </div>
  );
}