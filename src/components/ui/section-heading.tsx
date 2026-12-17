import Link from "next/link";
import type { ReactNode } from "react";

/** A section title with an optional "see all" link on the same line. */
export function SectionHeading({ title, children, href, linkLabel }: { title: string; children?: ReactNode; href?: string; linkLabel?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div className="max-w-2xl">
        <h2 className="text-2xl font-bold tracking-[-0.02em] sm:text-[1.75rem]">{title}</h2>
        {children && <p className="mt-2 text-stone">{children}</p>}
      </div>
      {href && linkLabel && (
        <Link href={href} className="text-sm font-semibold text-forest underline decoration-line decoration-2 underline-offset-[6px] hover:decoration-forest">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
