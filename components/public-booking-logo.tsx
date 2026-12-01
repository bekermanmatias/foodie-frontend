import { DEFAULT_BOOKING_LOGO_APPEARANCE, type BookingLogoAppearance } from "../lib/public-booking-branding";
import { cn } from "../lib/cn";

const logoSizes: Record<BookingLogoAppearance["size"], string> = {
  small: "max-h-14 sm:max-h-16",
  medium: "max-h-24 sm:max-h-28",
  large: "max-h-32 sm:max-h-40",
};

const logoBackgrounds: Record<BookingLogoAppearance["background"], string> = {
  transparent: "",
  light: "rounded-xl bg-white p-3",
  dark: "rounded-xl border border-white/15 bg-[#111012] p-3",
};

export function PublicBookingLogo({ src, alt, appearance = DEFAULT_BOOKING_LOGO_APPEARANCE }: {
  src: string;
  alt: string;
  appearance?: BookingLogoAppearance;
}) {
  return <span className={cn("inline-flex max-w-full align-top", logoBackgrounds[appearance.background])}>
    <img
      src={src}
      alt={alt}
      className={cn("h-auto w-auto max-w-full object-contain object-left", logoSizes[appearance.size], appearance.contrast === "inverted" && "invert")}
    />
  </span>;
}
