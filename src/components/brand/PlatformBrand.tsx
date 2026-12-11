import horizontal from "@/assets/real-one-horizontal.webp.asset.json";
import horizontalInverse from "@/assets/real-one-horizontal-inverse.webp.asset.json";
import { PLATFORM_NAME } from "@/lib/brand-assets";
import icon from "@/assets/real-one-icon.webp.asset.json";

/** Platform logo (horizontal); never sourced from a customer's CMS or settings. `inverse` is for dark surfaces. */
export function PlatformBrand({ inverse = false }: { inverse?: boolean }) {
  return (
    <span role="img" aria-label="REAL ONE" className="inline-flex shrink-0 items-center">
      <img src={inverse ? horizontalInverse.url : horizontal.url} alt="" width={720} height={198} decoding="async" className={inverse ? "h-9 w-auto" : "h-11 w-auto"} />
    </span>
  );
}

/** Platform symbol for discreet signatures (footers). */
export function PlatformMark({ className = "size-5" }: { className?: string }) {
  return <img src={icon.url} alt="" aria-hidden="true" width={192} height={192} loading="lazy" decoding="async" className={`shrink-0 object-contain ${className}`} />;
}

/** Discreet platform signature for page footers. */
export function PlatformSignature({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <PlatformMark />
      <span>{PLATFORM_NAME} — plataforma de gestão e tecnologia com IA para imobiliárias.</span>
    </span>
  );
}
