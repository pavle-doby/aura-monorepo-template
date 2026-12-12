import { cn } from "@repo/ui-web/lib/utils";

type BrandMarkProps = {
  className?: string;
};

/**
 * Placeholder app symbol: replace it with your logo (keep `fill-current` so it follows the
 * theme's text colour). Decorative: pair it with the visible name.
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={cn("size-6 shrink-0", className)}
    >
      <rect className="fill-current" x="2" y="2" width="20" height="20" rx="6" />
      <circle className="fill-background" cx="12" cy="12" r="4.5" />
    </svg>
  );
}
