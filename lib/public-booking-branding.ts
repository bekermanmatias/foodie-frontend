export function bookingLogoUrl(path: string | null | undefined, apiUrl: string) {
  if (!path?.startsWith("/uploads/restaurants/booking-logos/")) return null;
  return apiUrl.startsWith("/") ? path : new URL(path, apiUrl).href;
}

export type BookingLogoAppearance = {
  size: "small" | "medium" | "large";
  background: "transparent" | "light" | "dark";
  contrast: "original" | "inverted";
};

export const DEFAULT_BOOKING_LOGO_APPEARANCE = {
  size: "medium",
  background: "transparent",
  contrast: "original",
} satisfies BookingLogoAppearance;
