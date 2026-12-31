import { qrPath } from "@/lib/qr";
import type { Locale } from "@/lib/site-i18n";

const NAME: Record<Locale, string> = { pt: "Código QR", en: "QR code", es: "Código QR" };

/** Dark on white whatever the page looks like: it is how phones read it best. */
export function QrCode({
  text,
  label,
  locale,
  className = "",
}: {
  text: string;
  /** Where it goes, for whoever can't see it. */
  label: string;
  locale: Locale;
  className?: string;
}) {
  const { size, d } = qrPath(text);
  return (
    <svg
      role="img"
      aria-label={`${NAME[locale]}: ${label}`}
      viewBox={`0 0 ${size} ${size}`}
      // For the browsers of older TVs, that don't know the sizes of our classes.
      width={size * 8}
      height={size * 8}
      shapeRendering="crispEdges"
      className={className}
    >
      <rect width={size} height={size} fill="#fff" />
      <path d={d} fill="#000" />
    </svg>
  );
}
