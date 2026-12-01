import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="font-heading text-lg font-extrabold tracking-tight text-forest">
      BizNepal<span className="text-terracotta">.</span>
      <span className="font-medium"> AI</span>
    </Link>
  );
}