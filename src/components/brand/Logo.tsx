import Image from "next/image";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/cn";

/**
 * The IntelliFit logo has white lettering, so it must sit on a dark surface
 * (bg-sidebar or similar). On light surfaces use a gym's own logo instead.
 */
export function BrandLogo({
  variant = "full",
  className,
  priority,
}: {
  variant?: "full" | "icon";
  className?: string;
  priority?: boolean;
}) {
  if (variant === "icon") {
    return (
      <Image
        src="/brand/logo-icon.png"
        alt={BRAND.name}
        width={512}
        height={512}
        priority={priority}
        className={cn("size-10 object-contain", className)}
      />
    );
  }
  return (
    <Image
      src="/brand/logo.png"
      alt={`${BRAND.name} ${BRAND.product}`}
      width={1400}
      height={364}
      priority={priority}
      className={cn("h-12 w-auto", className)}
    />
  );
}
