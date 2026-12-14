import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-heading text-lg font-extrabold text-forest">
      <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="currentColor" />
        <path d="M6 23 13 11l5 8 3-4 5 8z" fill="#f7f6f0" />
        <circle cx="23" cy="10" r="2.5" fill="#c47755" />
      </svg>
      BizNepal<span className="font-semibold text-terracotta-deep">Store</span>
    </Link>
  );
}
