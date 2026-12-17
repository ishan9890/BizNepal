import { Coffee, CookingPot, Flower2, type LucideIcon, Shirt, Sparkles, Wheat } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils/cn";

/**
 * Product picture. Until real photos arrive (Cloudinary, Lesson 10) the seed data
 * points at placeholder files, so we draw a simple illustration instead: the
 * category's icon on one of four tints, picked from the product name so the same
 * product always looks the same, and neighbouring cards look different.
 */
const ICONS: Record<string, LucideIcon> = {
  "tea-and-coffee": Coffee,
  handicrafts: Sparkles,
  clothing: Shirt,
  "home-and-kitchen": CookingPot,
  "spices-and-food": Wheat,
  wellness: Flower2,
};

const TINTS = [
  { bg: "bg-mist", fg: "text-forest" },
  { bg: "bg-marigold-soft", fg: "text-[#8a5a00]" },
  { bg: "bg-dhaka-soft", fg: "text-dhaka" },
  { bg: "bg-sky", fg: "text-[#2c4f6b]" },
];

function pick(seed: string) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TINTS[h % TINTS.length];
}

type Props = {
  name: string;
  categorySlug: string;
  image: { url: string; alt: string } | null;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export function ProductArt({ name, categorySlug, image, className, sizes = "(min-width: 1024px) 25vw, 50vw", priority }: Props) {
  const isPlaceholder = !image || image.url.startsWith("/images/placeholders/");

  if (!isPlaceholder) {
    return (
      <div className={cn("relative overflow-hidden bg-mist", className)}>
        <Image src={image.url} alt={image.alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }

  const Icon = ICONS[categorySlug] ?? Sparkles;
  const tint = pick(name);
  return (
    <div role="img" aria-label={name} className={cn("relative flex items-center justify-center overflow-hidden", tint.bg, className)}>
      {/* A faint ridge line, echoing the logo */}
      <svg className={cn("absolute inset-x-0 bottom-0 h-1/3 w-full opacity-[0.12]", tint.fg)} viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 60 L40 22 L70 40 L110 8 L150 36 L175 24 L200 40 L200 60 Z" fill="currentColor" />
      </svg>
      <Icon className={cn("relative h-[34%] w-[34%]", tint.fg)} strokeWidth={1.25} aria-hidden="true" />
    </div>
  );
}
