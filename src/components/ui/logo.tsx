import Link from "next/link";

/** The mark: a Himalayan ridge with a marigold sun. */
export function Logo({ tone = "forest" }: { tone?: "forest" | "light" }) {
  const light = tone === "light";
  return (
    <Link
      href="/"
      aria-label="BizNepal Store home"
      className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap font-heading text-[1.2rem] font-extrabold tracking-[-0.02em] ${light ? "text-white" : "text-forest"}`}
    >
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill={light ? "#fafbf8" : "#163a2f"} />
        <path d="M5 24 12.5 11l4.5 7 3.5-5L27 24z" fill={light ? "#163a2f" : "#fafbf8"} />
        <circle cx="23" cy="9.5" r="2.75" fill="#e3a21a" />
      </svg>
      <span>
        BizNepal<span className={light ? "font-semibold text-marigold" : "font-semibold text-dhaka"}> Store</span>
      </span>
    </Link>
  );
}
